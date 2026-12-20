var FriendListTabsView = class {
  static {
    __name(this, "FriendListTabsView");
  }
  _friendList;
  _content = null;
  constructor(friendList) {
    this._friendList = friendList;
  }
  prepare(content) {
    this._content = content;
    this.refresh("prepare");
  }
  refresh(e) {
    if (this._content == null) return;
    this._content.width = this._friendList.tabs.tabContentWidth;
    let childByName = this._content.findChildByName("bg");
    if (childByName != null) {
      childByName.width = this._friendList.tabs.tabContentWidth;
    }
    let r = 1;
    for (let a of this._friendList.tabs.getTabs()) {
      let childByName = this._content.getChildByName(`flt_${a.id}`);
      if (childByName == null) continue;
      if (!this.isTabVisible(a.id)) {
        childByName.visible = false;
        continue;
      }
      childByName.visible = true;
      childByName.width = this._friendList.tabs.tabContentWidth;
      childByName.y = r;
      let o = this.refreshHeader(a, childByName);
      this.refreshTabContent(a, childByName);
      childByName.height = o + (a.selected ? this._friendList.tabs.tabContentHeight : 0);
      r += childByName.height;
    }
    this._content.height = r + 1;
    if (childByName != null) {
      childByName.height = this._content.height;
    }
  }
  isTabVisible(e) {
    return e !== FriendListTabId.TABID_FRIEND_REQUESTS ? true : this._friendList.friendRequests.requests.length > 0;
  }
  refreshTabContent(friendListTab, t) {
    if (friendListTab.selected) {
      if (friendListTab.view == null) {
        friendListTab.view = this.getTabContent(friendListTab);
      }
      if (friendListTab.view != null) {
        this.refreshTabContentDims(friendListTab.view);
        this.refreshScrollBarVisibility(friendListTab.view);
        t.addChild(friendListTab.view);
      }
    } else {
      if (friendListTab.view != null) {
        t.removeChild(friendListTab.view);
      }
    }
  }
  refreshHeader(friendListTab, t) {
    let childByName = t.getChildByName("header");
    if (childByName == null) return 0;
    childByName.width = this._friendList.tabs.tabContentWidth;
    this.showBgImage(childByName, friendListTab.newMessageArrived, "hdr_hilite");
    this.showBgImage(childByName, !friendListTab.newMessageArrived, friendListTab.headerPicName);
    let a = friendListTab.id === FriendListTabId.TABID_FRIENDS && !friendListTab.newMessageArrived;
    this.refreshArrowIcon(childByName, "arrow_down_black", friendListTab.selected && a, 12);
    this.refreshArrowIcon(childByName, "arrow_right_black", !friendListTab.selected && a, 15);
    this.refreshArrowIcon(childByName, "arrow_down_white", friendListTab.selected && !a, 12);
    this.refreshArrowIcon(childByName, "arrow_right_white", !friendListTab.selected && !a, 15);
    this.refreshTabText(friendListTab, childByName);
    return childByName.height;
  }
  showBgImage(e, t, r) {
    let childByName = e.getChildByName(r);
    if (!t) {
      if (childByName != null) {
        childByName.visible = false;
      }
      return;
    }
    if (childByName != null) {
      if (childByName.bitmap == null) {
        childByName.bitmap = this._friendList.getButtonImage(r);
        childByName.height = childByName.bitmap.height;
        e.height = childByName.bitmap.height;
        childByName.procedure = this.onTabClick.bind(this);
      }
      childByName.width = this._friendList.tabs.tabContentWidth;
      childByName.visible = true;
    }
  }
  refreshArrowIcon(e, t, r, a) {
    this._friendList.refreshButton(e, t, r, null, 0);
    if (!r) return;
    let childByName = e.findChildByName("caption_text");
    let childByName2 = e.findChildByName(t);
    if (childByName != null && childByName2 != null) {
      childByName2.x = childByName.textWidth + a;
    }
  }
  refreshTabText(friendListTab, t) {
    let childByName = t.findChildByName("caption_text");
    if (childByName != null) {
      childByName.text = `${friendListTab.name} (${friendListTab.tabView.getEntryCount()})`;
      childByName.textColor = this._friendList.laf.getTabTextColor(friendListTab.newMessageArrived, friendListTab.id);
    }
  }
  onTabClick(windowEvent, windowModel) {
    this._friendList.view.showInfo(windowEvent, `\${friendlist.tip.tab.${windowModel.id}}`);
    if (windowEvent.type !== WindowMouseEvent.CLICK) return;
    let tab = this._friendList.tabs.findTab(windowModel.id);
    if (tab != null) {
      for (let a of this._friendList.tabs.getTabs()) a.tabView.tabClicked(tab.id);
      this._friendList.tabs.toggleSelected(tab);
      this._friendList.view.refresh("tabClick");
      if (tab.selected)
        switch (tab.id) {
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
  getTabContent(friendListTab) {
    let xmlWindow = this._friendList.getXmlWindow("tab_content");
    if (xmlWindow == null) return null;
    xmlWindow.background = true;
    xmlWindow.color = this._friendList.laf.getTabBgColor(friendListTab.id);
    let tabContentFooter = this.getTabContentFooter(friendListTab);
    if (tabContentFooter != null) {
      xmlWindow.addChild(tabContentFooter);
    }
    let childByName = xmlWindow.findChildByName("list_content");
    if (childByName != null) {
      childByName.color = this._friendList.laf.getTabBgColor(friendListTab.id);
      friendListTab.tabView.fillList(childByName);
    }
    return xmlWindow;
  }
  refreshTabContentDims(e) {
    let childByName = e.getChildByName("footer");
    let childByName2 = e.getChildByName("list");
    if (childByName == null || childByName2 == null) return;
    let childByName3 = childByName2.getChildByName("scroller");
    let s = childByName2.getChildByName("list_content");
    let parent = childByName2.parent;
    if (childByName3 == null || s == null || parent == null) return;
    let tabContentWidth = this._friendList.tabs.tabContentWidth;
    let tabContentHeight = this._friendList.tabs.tabContentHeight;
    parent.height = Math.max(0, tabContentHeight);
    parent.width = tabContentWidth;
    let f = Math.max(tabContentHeight - childByName2.y - childByName.height, 0);
    childByName2.height = f;
    childByName3.height = f;
    s.height = f;
    childByName2.width = tabContentWidth;
    s.width = tabContentWidth;
    childByName3.x = tabContentWidth - 27;
    childByName.y = tabContentHeight - childByName.height;
    childByName.width = tabContentWidth;
  }
  refreshScrollBarVisibility(e) {
    let childByName = e.getChildByName("list");
    if (childByName == null) return;
    let childByName2 = childByName.getChildByName("scroller");
    let childByName3 = childByName.getChildByName("list_content");
    if (childByName2 == null || childByName3 == null) return;
    let s = childByName3.scrollableRegion.height > childByName3.height;
    let o = 22;
    let d = this._friendList.tabs.tabContentWidth - 10;
    let c = d - o;
    let f = s ? c : d;
    childByName2.visible = s;
    childByName3.width = f;
    this.change(childByName3, f);
  }
  change(itemListWindow, t) {
    for (let i = 0; i < itemListWindow.numListItems; i++) {
      let a = itemListWindow.getListItemAt(i);
      if (a != null) {
        a.width = t;
      }
    }
  }
  getTabContentFooter(friendListTab) {
    let xmlWindow = this._friendList.getXmlWindow(friendListTab.footerName);
    return xmlWindow == null ? null : (friendListTab.tabView.fillFooter(xmlWindow), xmlWindow);
  }
};
