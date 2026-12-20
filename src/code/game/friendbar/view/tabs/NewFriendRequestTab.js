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
  select(animate) {
    if (!this.selected) {
      let childByName = this._window?.findChildByName(NewFriendRequestTab.BUBBLE);
      if (childByName != null) {
        childByName.visible = true;
      }
      super.select(animate);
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
    let requestWindow = Tab.WINDOWING.buildFromXML(
      Tab.ASSETS.getAssetByName(NewFriendRequestTab.REQUEST_WINDOW_RESOURCE)?.content,
    );
    if (requestWindow == null) return null;
    let childByName = requestWindow.findChildByName(NewFriendEntityTab.CANVAS);
    let childByName2 = requestWindow.findChildByName(NewFriendEntityTab.HEADER);
    let childByName3 = requestWindow.findChildByName(NewFriendEntityTab.PROFILE);
    let icons = requestWindow.findChildByName(NewFriendEntityTab.ICONS);
    let bubble = requestWindow.findChildByName(NewFriendRequestTab.BUBBLE);
    requestWindow.x = 0;
    requestWindow.y = 0;
    requestWindow.width = NewFriendRequestTab.WIDTH;
    requestWindow.height = NewFriendRequestTab.HEIGHT;
    requestWindow.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    requestWindow.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    requestWindow.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    childByName2?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    childByName2?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    childByName2?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    if (childByName3 != null) {
      childByName3.addEventListener(WindowMouseEvent.CLICK, this.onProfileMouseEvent);
      childByName3.toolTipCaption = Tab.LOCALIZATION.getLocalization("infostand.profile.link.tooltip", "");
      childByName3.toolTipDelay = 100;
    }
    icons?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    icons?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    icons?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    if (childByName != null) {
      childByName.disposesBitmap = true;
    }
    if (bubble != null) {
      bubble.procedure = this.bubbleEventProc;
      bubble.y = -(bubble.height - (bubble.height - bubble.margins.bottom)) - 1;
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
      requestWindow.findChildByName(NewFriendEntityTab.ICONS)?.addListItemAt(window, 0);
    }
    return requestWindow;
  }
  releaseRequestTabWindow(requestWindow) {
    if (requestWindow.disposed) return;
    requestWindow.procedure = null;
    requestWindow.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    requestWindow.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    requestWindow.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    let childByName = requestWindow.findChildByName(NewFriendEntityTab.HEADER);
    childByName?.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    childByName?.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    childByName?.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    let childByName2 = requestWindow.findChildByName(NewFriendEntityTab.ICONS);
    childByName2?.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    childByName2?.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    childByName2?.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    requestWindow
      .findChildByName(NewFriendEntityTab.PROFILE)
      ?.removeEventListener(WindowMouseEvent.CLICK, this.onProfileMouseEvent);
    requestWindow.width = NewFriendRequestTab.WIDTH;
    requestWindow.height = NewFriendRequestTab.HEIGHT;
    requestWindow.color = NewFriendRequestTab.DEFAULT_COLOR;
    let childByName3 = requestWindow.findChildByName(NewFriendEntityTab.CANVAS);
    if (childByName3 != null) {
      childByName3.bitmap = null;
    }
    let childByTag = requestWindow.findChildByTag(NewFriendEntityTab.LABEL);
    if (childByTag != null) {
      childByTag.underline = false;
    }
  }
  bubbleEventProc = __name((event, target) => {
    if (this._friend != null) {
      if (event.type === WindowMouseEvent.CLICK)
        switch (target.name) {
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
      else if (event.type === WindowMouseEvent.OVER) {
        if (target.name === NewFriendRequestTab.REGION_REJECT) {
          let childByName = target.getChildByName(NewFriendRequestTab.REGION_REJECT_TEXT);
          if (childByName != null) {
            childByName.textColor = NewFriendRequestTab.REGION_REJECT_COLOR_EXPOSED;
          }
        }
        if (target.name === NewFriendEntityTab.BTN_PROFILE) {
          let childByName = target.findChildByName("icon");
          if (childByName != null) {
            childByName.style = 22;
          }
        }
        if (target.name === NewFriendEntityTab.PROFILE) {
          let childByName = target.getChildByName("name");
          if (childByName != null) {
            childByName.underline = true;
          }
        }
      } else if (event.type === WindowMouseEvent.OUT) {
        if (target.name === NewFriendRequestTab.REGION_REJECT) {
          let childByName = target.getChildByName(NewFriendRequestTab.REGION_REJECT_TEXT);
          if (childByName != null) {
            childByName.textColor = NewFriendRequestTab.REGION_REJECT_COLOR_NORMAL;
          }
        }
        if (target.name === NewFriendEntityTab.BTN_PROFILE) {
          let childByName = target.findChildByName("icon");
          if (childByName != null) {
            childByName.style = 21;
          }
        }
        if (target.name === NewFriendEntityTab.PROFILE) {
          let childByName = target.getChildByName("name");
          if (childByName != null) {
            childByName.underline = false;
          }
        }
      }
    }
  }, "bubbleEventProc");
};
