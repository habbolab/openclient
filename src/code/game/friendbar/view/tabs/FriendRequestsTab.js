var FriendRequestsTab = class FriendRequestsTab extends Tab {
  static {
    __name(this, "FriendRequestsTab");
  }
  static REQUESTS_WINDOW_RESOURCE = "friend_requests_tab_xml";
  static ICON = "icon";
  static LABEL = "label";
  static HEADER = "header";
  static CANVAS = "canvas";
  static BUBBLE = "bubble";
  static REQUEST_LIST = "request_entity_list";
  static NAME = "name";
  static COUNTER = "badge_counter";
  static REGION_PROFILE = "region_profile";
  static REGION_PROFILE_NAME = "region_profile_name";
  static BUTTON_ACCEPT_ALL = "button_accept_all";
  static CLICK_AREA_DISCARD_ALL = "click_area_discard_all";
  static BUTTON_CLOSE = "button_close";
  static BUTTON_ACCEPT = "button_accept";
  static CLICK_AREA_DISCARD = "click_area_discard";
  static TEXT_DISCARD = "text_discard";
  static _recycledTab = null;
  static DEFAULT_COLOR = 4294625561;
  static EXPOSED_COLOR = 4294957414;
  static REQUEST_ROW_COLOR_EVEN = 4289431312;
  static REQUEST_ROW_COLOR_ODD = 4290616362;
  static REGION_REJECT_COLOR_EXPOSED = 16770666;
  static REGION_REJECT_COLOR_NORMAL = 16777215;
  _requests = null;
  _requestListPopulated = false;
  _entity = null;
  static allocate(e) {
    let t = FriendRequestsTab._recycledTab ?? new FriendRequestsTab();
    t._recycled = false;
    t._requests = e;
    let r = t._window?.findChildByName(FriendRequestsTab.COUNTER);
    if (r != null) {
      r.caption = String(e.length);
    }
    return t;
  }
  constructor() {
    super();
    this._window = this.allocateRequestsTabWindow();
  }
  dispose() {
    if (this._window != null) {
      this.releaseRequestsTabWindow(this._window);
      this._window = null;
    }
    this._entity?.dispose();
    this._entity = null;
    super.dispose();
  }
  recycle() {
    if (!this.disposed && !this._recycled) {
      let t = this._window
        ?.findChildByName(FriendRequestsTab.BUBBLE)
        ?.content.getChildByName(FriendRequestsTab.REQUEST_LIST);
      if (t != null) for (; t.numListItems > 0;) t.removeListItemAt(0)?.dispose();
      this._requestListPopulated = false;
      this._requests = null;
      this._recycled = true;
      FriendRequestsTab._recycledTab = this;
    }
  }
  select(e) {
    if (!this.selected && this._window != null) {
      let t = this._window.findChildByName(FriendRequestsTab.BUBBLE);
      if (t != null) {
        t.visible = true;
        if (!this._requestListPopulated) {
          let r = t.content.getChildByName(FriendRequestsTab.REQUEST_LIST);
          if (r != null && this._entity != null && this._requests != null) {
            let a = 0;
            for (let s = 0; s < this._requests.length; s++) {
              let o = this._entity.clone();
              let d = this._requests[s];
              let c = o.findChildByName(FriendRequestsTab.CANVAS);
              o.color =
                s % 2 === 0 ? FriendRequestsTab.REQUEST_ROW_COLOR_EVEN : FriendRequestsTab.REQUEST_ROW_COLOR_ODD;
              o.id = d.id;
              o.findChildByName(FriendRequestsTab.NAME).caption = d.name;
              let f = Tab.VIEW.getAvatarFaceBitmap(d.figure);
              if (c != null && f != null) {
                c.disposesBitmap = false;
                c.bitmap = f;
                c.width = f.width;
                c.height = f.height;
                c.disposesBitmap = true;
              }
              r.addListItem(o);
              a += o.height + r.spacing;
            }
            r.height = a;
          }
        }
        this._requestListPopulated = true;
      }
      super.select(e);
    }
  }
  deselect(e) {
    if (this.selected) {
      let t = this._window?.findChildByName(FriendRequestsTab.BUBBLE);
      if (t != null) {
        t.visible = false;
      }
      super.deselect(e);
    }
  }
  expose() {
    super.expose();
    if (this._window != null) {
      this._window.color = this.exposed ? FriendRequestsTab.EXPOSED_COLOR : FriendRequestsTab.DEFAULT_COLOR;
      let e = this._window.findChildByTag(FriendRequestsTab.LABEL);
      if (e != null) {
        e.underline = this.exposed;
      }
    }
  }
  conceal() {
    super.conceal();
    if (this._window != null) {
      this._window.color = this.exposed ? FriendRequestsTab.EXPOSED_COLOR : FriendRequestsTab.DEFAULT_COLOR;
      let e = this._window.findChildByTag(FriendRequestsTab.LABEL);
      if (e != null) {
        e.underline = this.exposed;
      }
    }
  }
  avatarImageReady(e, t) {
    if (this.disposed) return;
    let a = this._window
      ?.findChildByName(FriendRequestsTab.BUBBLE)
      ?.content.getChildByName(FriendRequestsTab.REQUEST_LIST);
    if (a != null)
      for (let s = 0; s < a.numListItems; s++) {
        let o = a.getListItemAt(s);
        if (o != null && o.id === e.id) {
          let d = o.findChildByName(FriendRequestsTab.CANVAS);
          if (d != null) {
            d.disposesBitmap = true;
            d.bitmap = t;
            d.width = t.width;
            d.height = t.height;
          }
          return;
        }
      }
  }
  allocateRequestsTabWindow() {
    let e = Tab.WINDOWING.buildFromXML(Tab.ASSETS.getAssetByName(FriendRequestsTab.REQUESTS_WINDOW_RESOURCE)?.content);
    if (e == null) return null;
    let t = e.findChildByName(FriendRequestsTab.CANVAS);
    let r = e.findChildByName(FriendRequestsTab.HEADER);
    let a = e.findChildByName(FriendRequestsTab.REGION_PROFILE);
    let s = e.findChildByName(FriendRequestsTab.REGION_PROFILE_NAME);
    let o = e.findChildByName(FriendRequestsTab.BUBBLE);
    e.x = 0;
    e.y = 0;
    e.width = FriendRequestsTab.WIDTH;
    e.height = FriendRequestsTab.HEIGHT;
    e.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    e.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    e.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    r?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    r?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    r?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    if (a != null) {
      a.toolTipCaption = Tab.LOCALIZATION.getLocalization("infostand.profile.link.tooltip", "");
      a.toolTipDelay = 100;
    }
    if (s != null) {
      s.toolTipCaption = Tab.LOCALIZATION.getLocalization("infostand.profile.link.tooltip", "");
      s.toolTipDelay = 100;
    }
    if (t != null) {
      t.disposesBitmap = true;
    }
    if (o != null) {
      o.visible = false;
      o.y = -(o.height - (o.height - o.margins.bottom)) - 1;
      o.procedure = this.bubbleEventProc;
    }
    let d = e.findChildByName(FriendRequestsTab.ICON);
    if (d != null) {
      d.disposesBitmap = false;
      d.bitmap = Tab.ASSETS.getAssetByName("add_friends_icon_png")?.content;
    }
    let c = o?.content.getChildByName(FriendRequestsTab.REQUEST_LIST);
    this._entity = c?.removeListItemAt(0);
    return e;
  }
  releaseRequestsTabWindow(e) {
    if (e.disposed) return;
    e.procedure = null;
    e.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    e.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    e.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    let t = e.findChildByName(FriendRequestsTab.HEADER);
    t?.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    t?.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    t?.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    e.width = FriendRequestsTab.WIDTH;
    e.height = FriendRequestsTab.HEIGHT;
    e.color = FriendRequestsTab.DEFAULT_COLOR;
    let r = e.findChildByName(FriendRequestsTab.CANVAS);
    if (r != null) {
      r.bitmap = null;
    }
    let a = e.findChildByTag(FriendRequestsTab.LABEL);
    if (a != null) {
      a.underline = false;
    }
  }
  bubbleEventProc = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
        case FriendRequestsTab.BUTTON_CLOSE:
          if (this.selected) {
            Tab.VIEW.deSelect(true);
          }
          break;
        case FriendRequestsTab.BUTTON_ACCEPT_ALL:
          Tab.DATA.acceptAllFriendRequests();
          break;
        case FriendRequestsTab.CLICK_AREA_DISCARD_ALL:
          Tab.DATA.declineAllFriendRequests();
          break;
        case FriendRequestsTab.BUTTON_ACCEPT:
          Tab.DATA.acceptFriendRequest(t.parent?.id ?? 0);
          break;
        case FriendRequestsTab.CLICK_AREA_DISCARD:
          Tab.DATA.declineFriendRequest(t.parent?.id ?? 0);
          break;
        case FriendRequestsTab.REGION_PROFILE:
          Tab.TRACKING.trackGoogle("extendedProfile", "friendBar_multipleFriendRequestsAvatar");
          Tab.DATA.showProfile(t.parent?.id ?? 0);
          break;
        case FriendRequestsTab.REGION_PROFILE_NAME:
          Tab.TRACKING.trackGoogle("extendedProfile", "friendBar_multipleFriendRequestsName");
          Tab.DATA.showProfile(t.parent?.id ?? 0);
          break;
      }
    else if (e.type === WindowMouseEvent.OVER) {
      if (t.name === FriendRequestsTab.CLICK_AREA_DISCARD) {
        let r = t.getChildByName(FriendRequestsTab.TEXT_DISCARD);
        if (r != null) {
          r.textColor = FriendRequestsTab.REGION_REJECT_COLOR_EXPOSED;
        }
      }
      if (t.name === FriendRequestsTab.REGION_PROFILE_NAME) {
        let r = t.getChildByName(FriendRequestsTab.NAME);
        if (r != null) {
          r.underline = true;
        }
      }
    } else if (e.type === WindowMouseEvent.OUT) {
      if (t.name === FriendRequestsTab.CLICK_AREA_DISCARD) {
        let r = t.getChildByName(FriendRequestsTab.TEXT_DISCARD);
        if (r != null) {
          r.textColor = FriendRequestsTab.REGION_REJECT_COLOR_NORMAL;
        }
      }
      if (t.name === FriendRequestsTab.REGION_PROFILE_NAME) {
        let r = t.getChildByName(FriendRequestsTab.NAME);
        if (r != null) {
          r.underline = false;
        }
      }
    }
  }, "bubbleEventProc");
};
