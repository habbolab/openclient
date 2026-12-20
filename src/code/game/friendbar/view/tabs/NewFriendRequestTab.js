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
      let canvas = recycledTab._window?.findChildByName(NewFriendEntityTab.CANVAS);
      if (canvas != null) {
        canvas.bitmap = Tab.VIEW.getAvatarFaceBitmap(friendRequest.figure);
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
    let bubble = this._window?.findChildByName(NewFriendRequestTab.BUBBLE);
    if (bubble != null) {
      bubble.visible = false;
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
      let bubble = this._window?.findChildByName(NewFriendRequestTab.BUBBLE);
      if (bubble != null) {
        bubble.visible = true;
      }
      super.select(animate);
    }
  }
  deselect(animate) {
    if (this.selected) {
      let bubble = this._window?.findChildByName(NewFriendRequestTab.BUBBLE);
      if (bubble != null) {
        bubble.visible = false;
      }
      super.deselect(animate);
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
    let canvas = this._window?.findChildByName(NewFriendEntityTab.CANVAS);
    let avatarFaceBitmap = Tab.VIEW.getAvatarFaceBitmap(friendRequest.figure);
    if (canvas != null && avatarFaceBitmap != null) {
      canvas.bitmap = avatarFaceBitmap;
      canvas.width = avatarFaceBitmap.width;
      canvas.height = avatarFaceBitmap.height;
    }
  }
  allocateRequestTabWindow() {
    let requestWindow = Tab.WINDOWING.buildFromXML(
      Tab.ASSETS.getAssetByName(NewFriendRequestTab.REQUEST_WINDOW_RESOURCE)?.content,
    );
    if (requestWindow == null) return null;
    let canvas = requestWindow.findChildByName(NewFriendEntityTab.CANVAS);
    let header = requestWindow.findChildByName(NewFriendEntityTab.HEADER);
    let profileRegion = requestWindow.findChildByName(NewFriendEntityTab.PROFILE);
    let icons = requestWindow.findChildByName(NewFriendEntityTab.ICONS);
    let bubble = requestWindow.findChildByName(NewFriendRequestTab.BUBBLE);
    requestWindow.x = 0;
    requestWindow.y = 0;
    requestWindow.width = NewFriendRequestTab.WIDTH;
    requestWindow.height = NewFriendRequestTab.HEIGHT;
    requestWindow.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    requestWindow.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    requestWindow.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    header?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    header?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    header?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    if (profileRegion != null) {
      profileRegion.addEventListener(WindowMouseEvent.CLICK, this.onProfileMouseEvent);
      profileRegion.toolTipCaption = Tab.LOCALIZATION.getLocalization("infostand.profile.link.tooltip", "");
      profileRegion.toolTipDelay = 100;
    }
    icons?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    icons?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    icons?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    if (canvas != null) {
      canvas.disposesBitmap = true;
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
      let bitmapWindow = Tab.WINDOWING.createWindow(
        "BITMAP",
        "",
        WindowType.WINDOW_TYPE_BITMAP_WRAPPER,
        WindowStyle.WINDOW_STYLE_DEFAULT,
        WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT,
        new FlashRectangle(0, 0, 25, 25),
      );
      if (bitmapWindow != null) {
        bitmapWindow.disposesBitmap = false;
        bitmapWindow.bitmap = Tab.ASSETS.getAssetByName("plus_friend_icon_png")?.content;
        window.addChild(bitmapWindow);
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
    let header = requestWindow.findChildByName(NewFriendEntityTab.HEADER);
    header?.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    header?.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    header?.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    let icons = requestWindow.findChildByName(NewFriendEntityTab.ICONS);
    icons?.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    icons?.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    icons?.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    requestWindow
      .findChildByName(NewFriendEntityTab.PROFILE)
      ?.removeEventListener(WindowMouseEvent.CLICK, this.onProfileMouseEvent);
    requestWindow.width = NewFriendRequestTab.WIDTH;
    requestWindow.height = NewFriendRequestTab.HEIGHT;
    requestWindow.color = NewFriendRequestTab.DEFAULT_COLOR;
    let canvas = requestWindow.findChildByName(NewFriendEntityTab.CANVAS);
    if (canvas != null) {
      canvas.bitmap = null;
    }
    let label = requestWindow.findChildByTag(NewFriendEntityTab.LABEL);
    if (label != null) {
      label.underline = false;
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
          let rejectText = target.getChildByName(NewFriendRequestTab.REGION_REJECT_TEXT);
          if (rejectText != null) {
            rejectText.textColor = NewFriendRequestTab.REGION_REJECT_COLOR_EXPOSED;
          }
        }
        if (target.name === NewFriendEntityTab.BTN_PROFILE) {
          let icon = target.findChildByName("icon");
          if (icon != null) {
            icon.style = 22;
          }
        }
        if (target.name === NewFriendEntityTab.PROFILE) {
          let name = target.getChildByName("name");
          if (name != null) {
            name.underline = true;
          }
        }
      } else if (event.type === WindowMouseEvent.OUT) {
        if (target.name === NewFriendRequestTab.REGION_REJECT) {
          let rejectText = target.getChildByName(NewFriendRequestTab.REGION_REJECT_TEXT);
          if (rejectText != null) {
            rejectText.textColor = NewFriendRequestTab.REGION_REJECT_COLOR_NORMAL;
          }
        }
        if (target.name === NewFriendEntityTab.BTN_PROFILE) {
          let icon = target.findChildByName("icon");
          if (icon != null) {
            icon.style = 21;
          }
        }
        if (target.name === NewFriendEntityTab.PROFILE) {
          let name = target.getChildByName("name");
          if (name != null) {
            name.underline = false;
          }
        }
      }
    }
  }, "bubbleEventProc");
};
