var NewFriendRequestTab = class NewFriendRequestTab extends NewFriendEntityTab {
  static {
    __name(this, "NewFriendRequestTab");
  }
  static REQUEST_WINDOW_RESOURCE = "friend_request_tab_xml";
  static BUBBLE = "bubble";
  static BUTTON_ACCEPT = "button_accept";
  static BUTTON_CLOSE = "button_close";
  static REGION_REJECT = "click_region_reject";
  static REGION_REJECT_TEXT = "link_reject";
  static DEFAULT_COLOR = 16435481;
  static EXPOSED_COLOR = 16767334;
  static REGION_REJECT_COLOR_EXPOSED = 16770666;
  static REGION_REJECT_COLOR_NORMAL = 16777215;
  static _recycledTab = null;
  static allocate(friendRequest) {
    let recycledTab = NewFriendRequestTab._recycledTab ?? new NewFriendRequestTab();
    recycledTab._recycled = false;
    if (recycledTab.friend != null && recycledTab.friend.figure !== friendRequest.figure) {
      let childByName = recycledTab._window?.findChildByName(NewFriendEntityTab.CANVAS);
      if (childByName != null) {
        childByName.bitmap = Tab.VIEW.getAvatarFaceBitmap(friendRequest.figure);
      }
    }
    recycledTab.friend = new FriendEntity(
      friendRequest.id,
      friendRequest.name,
      "",
      "",
      -1,
      false,
      false,
      friendRequest.figure,
      0,
      "",
    );
    return recycledTab;
  }
  constructor() {
    super();
    this._window = this.allocateRequestTabWindow();
    let childByName = this._window?.findChildByName(NewFriendRequestTab.BUBBLE);
    if (childByName != null) {
      childByName.visible = false;
    }
  }
  dispose() {
    if (this._window != null) {
      this.releaseRequestTabWindow(this._window);
      this._window = null;
    }
    super.dispose();
  }
  recycle() {
    if (!this.disposed && !this._recycled) {
      this._friend = null;
      this._recycled = true;
      NewFriendRequestTab._recycledTab = this;
    }
  }
  select(e) {
    if (!this.selected) {
      let childByName = this._window?.findChildByName(NewFriendRequestTab.BUBBLE);
      if (childByName != null) {
        childByName.visible = true;
      }
      super.select(e);
    }
  }
  deselect(e) {
    if (this.selected) {
      let childByName = this._window?.findChildByName(NewFriendRequestTab.BUBBLE);
      if (childByName != null) {
        childByName.visible = false;
      }
      super.deselect(e);
    }
  }
  expose() {
    super.expose();
    if (this._window != null) {
      this._window.color = this.exposed ? NewFriendRequestTab.EXPOSED_COLOR : NewFriendRequestTab.DEFAULT_COLOR;
    }
  }
  conceal() {
    super.conceal();
    if (this._window != null) {
      this._window.color = this.exposed ? NewFriendRequestTab.EXPOSED_COLOR : NewFriendRequestTab.DEFAULT_COLOR;
    }
  }
  avatarImageReady(friendRequest, bitmapData) {
    if (this.disposed || this.friend == null || this.friend.figure !== friendRequest.figure) return;
    let childByName = this._window?.findChildByName(NewFriendEntityTab.CANVAS);
    let avatarFaceBitmap = Tab.VIEW.getAvatarFaceBitmap(friendRequest.figure);
    if (childByName != null && avatarFaceBitmap != null) {
      childByName.bitmap = avatarFaceBitmap;
      childByName.width = avatarFaceBitmap.width;
      childByName.height = avatarFaceBitmap.height;
    }
  }
  allocateRequestTabWindow() {
    let e = Tab.WINDOWING.buildFromXML(Tab.ASSETS.getAssetByName(NewFriendRequestTab.REQUEST_WINDOW_RESOURCE)?.content);
    if (e == null) return null;
    let childByName = e.findChildByName(NewFriendEntityTab.CANVAS);
    let childByName2 = e.findChildByName(NewFriendEntityTab.HEADER);
    let childByName3 = e.findChildByName(NewFriendEntityTab.PROFILE);
    let s = e.findChildByName(NewFriendEntityTab.ICONS);
    let o = e.findChildByName(NewFriendRequestTab.BUBBLE);
    e.x = 0;
    e.y = 0;
    e.width = NewFriendRequestTab.WIDTH;
    e.height = NewFriendRequestTab.HEIGHT;
    e.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    e.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    e.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    childByName2?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    childByName2?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    childByName2?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    if (childByName3 != null) {
      childByName3.addEventListener(WindowMouseEvent.CLICK, this.onProfileMouseEvent);
      childByName3.toolTipCaption = Tab.LOCALIZATION.getLocalization("infostand.profile.link.tooltip", "");
      childByName3.toolTipDelay = 100;
    }
    s?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    s?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    s?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    if (childByName != null) {
      childByName.disposesBitmap = true;
    }
    if (o != null) {
      o.procedure = this.bubbleEventProc;
      o.y = -(o.height - (o.height - o.margins.bottom)) - 1;
    }
    let window = Tab.WINDOWING.createWindow(
      "ICON",
      "",
      WindowType.WINDOW_TYPE_REGION,
      WindowStyle.WINDOW_STYLE_DEFAULT,
      WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR,
      new FlashRectangle(0, 0, 25, 25),
    );
    if (window != null) {
      window.mouseThreshold = 0;
      let window2 = Tab.WINDOWING.createWindow(
        "BITMAP",
        "",
        WindowType.WINDOW_TYPE_BITMAP_WRAPPER,
        WindowStyle.WINDOW_STYLE_DEFAULT,
        WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT,
        new FlashRectangle(0, 0, 25, 25),
      );
      if (window2 != null) {
        window2.disposesBitmap = false;
        window2.bitmap = Tab.ASSETS.getAssetByName("plus_friend_icon_png")?.content;
        window.addChild(window2);
      }
      e.findChildByName(NewFriendEntityTab.ICONS)?.addListItemAt(window, 0);
    }
    return e;
  }
  releaseRequestTabWindow(e) {
    if (e.disposed) return;
    e.procedure = null;
    e.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    e.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    e.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    let childByName = e.findChildByName(NewFriendEntityTab.HEADER);
    childByName?.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    childByName?.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    childByName?.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    let childByName2 = e.findChildByName(NewFriendEntityTab.ICONS);
    childByName2?.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    childByName2?.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    childByName2?.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    e.findChildByName(NewFriendEntityTab.PROFILE)?.removeEventListener(
      WindowMouseEvent.CLICK,
      this.onProfileMouseEvent,
    );
    e.width = NewFriendRequestTab.WIDTH;
    e.height = NewFriendRequestTab.HEIGHT;
    e.color = NewFriendRequestTab.DEFAULT_COLOR;
    let childByName3 = e.findChildByName(NewFriendEntityTab.CANVAS);
    if (childByName3 != null) {
      childByName3.bitmap = null;
    }
    let childByTag = e.findChildByTag(NewFriendEntityTab.LABEL);
    if (childByTag != null) {
      childByTag.underline = false;
    }
  }
  bubbleEventProc = __name((e, t) => {
    if (this._friend != null) {
      if (e.type === WindowMouseEvent.CLICK)
        switch (t.name) {
          case NewFriendRequestTab.BUTTON_ACCEPT:
            Tab.DATA.acceptFriendRequest(this._friend.id);
            break;
          case NewFriendRequestTab.BUTTON_CLOSE:
            if (this.selected) {
              Tab.VIEW.deSelect(true);
            }
            break;
          case NewFriendEntityTab.BTN_PROFILE:
            Tab.TRACKING.trackGoogle("extendedProfile", "friendBar_friendRequestButton");
            Tab.DATA.showProfile(this._friend.id);
            break;
          case NewFriendRequestTab.REGION_REJECT:
            Tab.DATA.declineFriendRequest(this._friend.id);
            break;
        }
      else if (e.type === WindowMouseEvent.OVER) {
        if (t.name === NewFriendRequestTab.REGION_REJECT) {
          let childByName = t.getChildByName(NewFriendRequestTab.REGION_REJECT_TEXT);
          if (childByName != null) {
            childByName.textColor = NewFriendRequestTab.REGION_REJECT_COLOR_EXPOSED;
          }
        }
        if (t.name === NewFriendEntityTab.BTN_PROFILE) {
          let childByName = t.findChildByName("icon");
          if (childByName != null) {
            childByName.style = 22;
          }
        }
        if (t.name === NewFriendEntityTab.PROFILE) {
          let childByName = t.getChildByName("name");
          if (childByName != null) {
            childByName.underline = true;
          }
        }
      } else if (e.type === WindowMouseEvent.OUT) {
        if (t.name === NewFriendRequestTab.REGION_REJECT) {
          let childByName = t.getChildByName(NewFriendRequestTab.REGION_REJECT_TEXT);
          if (childByName != null) {
            childByName.textColor = NewFriendRequestTab.REGION_REJECT_COLOR_NORMAL;
          }
        }
        if (t.name === NewFriendEntityTab.BTN_PROFILE) {
          let childByName = t.findChildByName("icon");
          if (childByName != null) {
            childByName.style = 21;
          }
        }
        if (t.name === NewFriendEntityTab.PROFILE) {
          let childByName = t.getChildByName("name");
          if (childByName != null) {
            childByName.underline = false;
          }
        }
      }
    }
  }, "bubbleEventProc");
};
