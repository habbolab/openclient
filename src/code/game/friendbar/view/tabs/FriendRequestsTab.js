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
    let recycledTab = FriendRequestsTab._recycledTab ?? new FriendRequestsTab();
    recycledTab._recycled = false;
    recycledTab._requests = e;
    let childByName = recycledTab._window?.findChildByName(FriendRequestsTab.COUNTER);
    if (childByName != null) {
      childByName.caption = String(e.length);
    }
    return recycledTab;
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
      let childByName = this._window
        ?.findChildByName(FriendRequestsTab.BUBBLE)
        ?.content.getChildByName(FriendRequestsTab.REQUEST_LIST);
      if (childByName != null) for (; childByName.numListItems > 0;) childByName.removeListItemAt(0)?.dispose();
      this._requestListPopulated = false;
      this._requests = null;
      this._recycled = true;
      FriendRequestsTab._recycledTab = this;
    }
  }
  select(e) {
    if (!this.selected && this._window != null) {
      let childByName = this._window.findChildByName(FriendRequestsTab.BUBBLE);
      if (childByName != null) {
        childByName.visible = true;
        if (!this._requestListPopulated) {
          let childByName2 = childByName.content.getChildByName(FriendRequestsTab.REQUEST_LIST);
          if (childByName2 != null && this._entity != null && this._requests != null) {
            let a = 0;
            for (let i = 0; i < this._requests.length; i++) {
              let o = this._entity.clone();
              let d = this._requests[i];
              let childByName = o.findChildByName(FriendRequestsTab.CANVAS);
              o.color =
                i % 2 === 0 ? FriendRequestsTab.REQUEST_ROW_COLOR_EVEN : FriendRequestsTab.REQUEST_ROW_COLOR_ODD;
              o.id = d.id;
              o.findChildByName(FriendRequestsTab.NAME).caption = d.name;
              let avatarFaceBitmap = Tab.VIEW.getAvatarFaceBitmap(d.figure);
              if (childByName != null && avatarFaceBitmap != null) {
                childByName.disposesBitmap = false;
                childByName.bitmap = avatarFaceBitmap;
                childByName.width = avatarFaceBitmap.width;
                childByName.height = avatarFaceBitmap.height;
                childByName.disposesBitmap = true;
              }
              childByName2.addListItem(o);
              a += o.height + childByName2.spacing;
            }
            childByName2.height = a;
          }
        }
        this._requestListPopulated = true;
      }
      super.select(e);
    }
  }
  deselect(e) {
    if (this.selected) {
      let childByName = this._window?.findChildByName(FriendRequestsTab.BUBBLE);
      if (childByName != null) {
        childByName.visible = false;
      }
      super.deselect(e);
    }
  }
  expose() {
    super.expose();
    if (this._window != null) {
      this._window.color = this.exposed ? FriendRequestsTab.EXPOSED_COLOR : FriendRequestsTab.DEFAULT_COLOR;
      let childByTag = this._window.findChildByTag(FriendRequestsTab.LABEL);
      if (childByTag != null) {
        childByTag.underline = this.exposed;
      }
    }
  }
  conceal() {
    super.conceal();
    if (this._window != null) {
      this._window.color = this.exposed ? FriendRequestsTab.EXPOSED_COLOR : FriendRequestsTab.DEFAULT_COLOR;
      let childByTag = this._window.findChildByTag(FriendRequestsTab.LABEL);
      if (childByTag != null) {
        childByTag.underline = this.exposed;
      }
    }
  }
  avatarImageReady(friendRequest, bitmapData) {
    if (this.disposed) return;
    let childByName = this._window
      ?.findChildByName(FriendRequestsTab.BUBBLE)
      ?.content.getChildByName(FriendRequestsTab.REQUEST_LIST);
    if (childByName != null)
      for (let i = 0; i < childByName.numListItems; i++) {
        let o = childByName.getListItemAt(i);
        if (o != null && o.id === friendRequest.id) {
          let childByName = o.findChildByName(FriendRequestsTab.CANVAS);
          if (childByName != null) {
            childByName.disposesBitmap = true;
            childByName.bitmap = bitmapData;
            childByName.width = bitmapData.width;
            childByName.height = bitmapData.height;
          }
          return;
        }
      }
  }
  allocateRequestsTabWindow() {
    let e = Tab.WINDOWING.buildFromXML(Tab.ASSETS.getAssetByName(FriendRequestsTab.REQUESTS_WINDOW_RESOURCE)?.content);
    if (e == null) return null;
    let childByName = e.findChildByName(FriendRequestsTab.CANVAS);
    let childByName2 = e.findChildByName(FriendRequestsTab.HEADER);
    let childByName3 = e.findChildByName(FriendRequestsTab.REGION_PROFILE);
    let s = e.findChildByName(FriendRequestsTab.REGION_PROFILE_NAME);
    let o = e.findChildByName(FriendRequestsTab.BUBBLE);
    e.x = 0;
    e.y = 0;
    e.width = FriendRequestsTab.WIDTH;
    e.height = FriendRequestsTab.HEIGHT;
    e.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    e.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    e.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    childByName2?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    childByName2?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    childByName2?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    if (childByName3 != null) {
      childByName3.toolTipCaption = Tab.LOCALIZATION.getLocalization("infostand.profile.link.tooltip", "");
      childByName3.toolTipDelay = 100;
    }
    if (s != null) {
      s.toolTipCaption = Tab.LOCALIZATION.getLocalization("infostand.profile.link.tooltip", "");
      s.toolTipDelay = 100;
    }
    if (childByName != null) {
      childByName.disposesBitmap = true;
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
    let childByName = e.findChildByName(FriendRequestsTab.HEADER);
    childByName?.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    childByName?.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    childByName?.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    e.width = FriendRequestsTab.WIDTH;
    e.height = FriendRequestsTab.HEIGHT;
    e.color = FriendRequestsTab.DEFAULT_COLOR;
    let childByName2 = e.findChildByName(FriendRequestsTab.CANVAS);
    if (childByName2 != null) {
      childByName2.bitmap = null;
    }
    let childByTag = e.findChildByTag(FriendRequestsTab.LABEL);
    if (childByTag != null) {
      childByTag.underline = false;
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
        let childByName = t.getChildByName(FriendRequestsTab.TEXT_DISCARD);
        if (childByName != null) {
          childByName.textColor = FriendRequestsTab.REGION_REJECT_COLOR_EXPOSED;
        }
      }
      if (t.name === FriendRequestsTab.REGION_PROFILE_NAME) {
        let childByName = t.getChildByName(FriendRequestsTab.NAME);
        if (childByName != null) {
          childByName.underline = true;
        }
      }
    } else if (e.type === WindowMouseEvent.OUT) {
      if (t.name === FriendRequestsTab.CLICK_AREA_DISCARD) {
        let childByName = t.getChildByName(FriendRequestsTab.TEXT_DISCARD);
        if (childByName != null) {
          childByName.textColor = FriendRequestsTab.REGION_REJECT_COLOR_NORMAL;
        }
      }
      if (t.name === FriendRequestsTab.REGION_PROFILE_NAME) {
        let childByName = t.getChildByName(FriendRequestsTab.NAME);
        if (childByName != null) {
          childByName.underline = false;
        }
      }
    }
  }, "bubbleEventProc");
};
