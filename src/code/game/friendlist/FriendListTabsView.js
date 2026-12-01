var FriendListTabsView = class {
  static {
    __name(this, "FriendListTabsView");
  }
  _friendList;
  _content = null;
  constructor(e) {
    this._friendList = e;
  }
  prepare(e) {
    this._content = e;
    this.refresh("prepare");
  }
  refresh(e) {
    if (this._content == null) return;
    this._content.width = this._friendList.tabs.tabContentWidth;
    let t = this._content.findChildByName("bg");
    if (t != null) {
      t.width = this._friendList.tabs.tabContentWidth;
    }
    let r = 1;
    for (let a of this._friendList.tabs.getTabs()) {
      let s = this._content.getChildByName(`flt_${a.id}`);
      if (s == null) continue;
      if (!this.isTabVisible(a.id)) {
        s.visible = false;
        continue;
      }
      s.visible = true;
      s.width = this._friendList.tabs.tabContentWidth;
      s.y = r;
      let o = this.refreshHeader(a, s);
      this.refreshTabContent(a, s);
      s.height = o + (a.selected ? this._friendList.tabs.tabContentHeight : 0);
      r += s.height;
    }
    this._content.height = r + 1;
    if (t != null) {
      t.height = this._content.height;
    }
  }
  isTabVisible(e) {
    return e !== FriendListTabId.TABID_FRIEND_REQUESTS ? true : this._friendList.friendRequests.requests.length > 0;
  }
  refreshTabContent(e, t) {
    if (e.selected) {
      if (e.view == null) {
        e.view = this.getTabContent(e);
      }
      if (e.view != null) {
        this.refreshTabContentDims(e.view);
        this.refreshScrollBarVisibility(e.view);
        t.addChild(e.view);
      }
    } else {
      if (e.view != null) {
        t.removeChild(e.view);
      }
    }
  }
  refreshHeader(e, t) {
    let r = t.getChildByName("header");
    if (r == null) return 0;
    r.width = this._friendList.tabs.tabContentWidth;
    this.showBgImage(r, e.newMessageArrived, "hdr_hilite");
    this.showBgImage(r, !e.newMessageArrived, e.headerPicName);
    let a = e.id === FriendListTabId.TABID_FRIENDS && !e.newMessageArrived;
    this.refreshArrowIcon(r, "arrow_down_black", e.selected && a, 12);
    this.refreshArrowIcon(r, "arrow_right_black", !e.selected && a, 15);
    this.refreshArrowIcon(r, "arrow_down_white", e.selected && !a, 12);
    this.refreshArrowIcon(r, "arrow_right_white", !e.selected && !a, 15);
    this.refreshTabText(e, r);
    return r.height;
  }
  showBgImage(e, t, r) {
    let a = e.getChildByName(r);
    if (!t) {
      if (a != null) {
        a.visible = false;
      }
      return;
    }
    if (a != null) {
      if (a.bitmap == null) {
        a.bitmap = this._friendList.getButtonImage(r);
        a.height = a.bitmap.height;
        e.height = a.bitmap.height;
        a.procedure = this.onTabClick.bind(this);
      }
      a.width = this._friendList.tabs.tabContentWidth;
      a.visible = true;
    }
  }
  refreshArrowIcon(e, t, r, a) {
    this._friendList.refreshButton(e, t, r, null, 0);
    if (!r) return;
    let s = e.findChildByName("caption_text");
    let o = e.findChildByName(t);
    if (s != null && o != null) {
      o.x = s.textWidth + a;
    }
  }
  refreshTabText(e, t) {
    let r = t.findChildByName("caption_text");
    if (r != null) {
      r.text = `${e.name} (${e.tabView.getEntryCount()})`;
      r.textColor = this._friendList.laf.getTabTextColor(e.newMessageArrived, e.id);
    }
  }
  onTabClick(e, t) {
    this._friendList.view.showInfo(e, `\${friendlist.tip.tab.${t.id}}`);
    if (e.type !== WindowMouseEvent.CLICK) return;
    let r = this._friendList.tabs.findTab(t.id);
    if (r != null) {
      for (let a of this._friendList.tabs.getTabs()) a.tabView.tabClicked(r.id);
      this._friendList.tabs.toggleSelected(r);
      this._friendList.view.refresh("tabClick");
      if (r.selected)
        switch (r.id) {
          case FriendListTabId.TABID_FRIENDS:
            this._friendList.trackFriendListEvent(HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_FRIENDS);
            break;
          case FriendListTabId.TABID_SEARCH:
            this._friendList.trackFriendListEvent(HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_SEARCH);
            break;
          case FriendListTabId.TABID_FRIEND_REQUESTS:
            this._friendList.trackFriendListEvent(HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_REQUEST);
            break;
        }
      else
        this._friendList.trackFriendListEvent(HabboFriendListTrackingEvent.HABBO_FRIENDLIST_TRACKING_EVENT_MINIMIZED);
    }
  }
  getTabContent(e) {
    let t = this._friendList.getXmlWindow("tab_content");
    if (t == null) return null;
    t.background = true;
    t.color = this._friendList.laf.getTabBgColor(e.id);
    let r = this.getTabContentFooter(e);
    if (r != null) {
      t.addChild(r);
    }
    let a = t.findChildByName("list_content");
    if (a != null) {
      a.color = this._friendList.laf.getTabBgColor(e.id);
      e.tabView.fillList(a);
    }
    return t;
  }
  refreshTabContentDims(e) {
    let t = e.getChildByName("footer");
    let r = e.getChildByName("list");
    if (t == null || r == null) return;
    let a = r.getChildByName("scroller");
    let s = r.getChildByName("list_content");
    let o = r.parent;
    if (a == null || s == null || o == null) return;
    let d = this._friendList.tabs.tabContentWidth;
    let c = this._friendList.tabs.tabContentHeight;
    o.height = Math.max(0, c);
    o.width = d;
    let f = Math.max(c - r.y - t.height, 0);
    r.height = f;
    a.height = f;
    s.height = f;
    r.width = d;
    s.width = d;
    a.x = d - 27;
    t.y = c - t.height;
    t.width = d;
  }
  refreshScrollBarVisibility(e) {
    let t = e.getChildByName("list");
    if (t == null) return;
    let r = t.getChildByName("scroller");
    let a = t.getChildByName("list_content");
    if (r == null || a == null) return;
    let s = a.scrollableRegion.height > a.height;
    let o = 22;
    let d = this._friendList.tabs.tabContentWidth - 10;
    let c = d - o;
    let f = s ? c : d;
    r.visible = s;
    a.width = f;
    this.change(a, f);
  }
  change(e, t) {
    for (let r = 0; r < e.numListItems; r++) {
      let a = e.getListItemAt(r);
      if (a != null) {
        a.width = t;
      }
    }
  }
  getTabContentFooter(e) {
    let t = this._friendList.getXmlWindow(e.footerName);
    return t == null ? null : (e.tabView.fillFooter(t), t);
  }
};
