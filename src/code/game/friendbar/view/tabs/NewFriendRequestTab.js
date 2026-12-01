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
  static allocate(e) {
    let t = NewFriendRequestTab._recycledTab ?? new NewFriendRequestTab();
    t._recycled = false;
    if (t.friend != null && t.friend.figure !== e.figure) {
      let r = t._window?.findChildByName(NewFriendEntityTab.CANVAS);
      if (r != null) {
        r.bitmap = Tab.VIEW.getAvatarFaceBitmap(e.figure);
      }
    }
    t.friend = new FriendEntity(e.id, e.name, "", "", -1, false, false, e.figure, 0, "");
    return t;
  }
  constructor() {
    super();
    this._window = this.allocateRequestTabWindow();
    let e = this._window?.findChildByName(NewFriendRequestTab.BUBBLE);
    if (e != null) {
      e.visible = false;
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
      let t = this._window?.findChildByName(NewFriendRequestTab.BUBBLE);
      if (t != null) {
        t.visible = true;
      }
      super.select(e);
    }
  }
  deselect(e) {
    if (this.selected) {
      let t = this._window?.findChildByName(NewFriendRequestTab.BUBBLE);
      if (t != null) {
        t.visible = false;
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
  avatarImageReady(e, t) {
    if (this.disposed || this.friend == null || this.friend.figure !== e.figure) return;
    let r = this._window?.findChildByName(NewFriendEntityTab.CANVAS);
    let a = Tab.VIEW.getAvatarFaceBitmap(e.figure);
    if (r != null && a != null) {
      r.bitmap = a;
      r.width = a.width;
      r.height = a.height;
    }
  }
  allocateRequestTabWindow() {
    let e = Tab.WINDOWING.buildFromXML(Tab.ASSETS.getAssetByName(NewFriendRequestTab.REQUEST_WINDOW_RESOURCE)?.content);
    if (e == null) return null;
    let t = e.findChildByName(NewFriendEntityTab.CANVAS);
    let r = e.findChildByName(NewFriendEntityTab.HEADER);
    let a = e.findChildByName(NewFriendEntityTab.PROFILE);
    let s = e.findChildByName(NewFriendEntityTab.ICONS);
    let o = e.findChildByName(NewFriendRequestTab.BUBBLE);
    e.x = 0;
    e.y = 0;
    e.width = NewFriendRequestTab.WIDTH;
    e.height = NewFriendRequestTab.HEIGHT;
    e.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    e.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    e.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    r?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    r?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    r?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    if (a != null) {
      a.addEventListener(WindowMouseEvent.CLICK, this.onProfileMouseEvent);
      a.toolTipCaption = Tab.LOCALIZATION.getLocalization("infostand.profile.link.tooltip", "");
      a.toolTipDelay = 100;
    }
    s?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    s?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    s?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    if (t != null) {
      t.disposesBitmap = true;
    }
    if (o != null) {
      o.procedure = this.bubbleEventProc;
      o.y = -(o.height - (o.height - o.margins.bottom)) - 1;
    }
    let d = Tab.WINDOWING.createWindow(
      "ICON",
      "",
      WindowType.WINDOW_TYPE_REGION,
      WindowStyle.WINDOW_STYLE_DEFAULT,
      WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR,
      new FlashRectangle(0, 0, 25, 25),
    );
    if (d != null) {
      d.mouseThreshold = 0;
      let c = Tab.WINDOWING.createWindow(
        "BITMAP",
        "",
        WindowType.WINDOW_TYPE_BITMAP_WRAPPER,
        WindowStyle.WINDOW_STYLE_DEFAULT,
        WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT,
        new FlashRectangle(0, 0, 25, 25),
      );
      if (c != null) {
        c.disposesBitmap = false;
        c.bitmap = Tab.ASSETS.getAssetByName("plus_friend_icon_png")?.content;
        d.addChild(c);
      }
      e.findChildByName(NewFriendEntityTab.ICONS)?.addListItemAt(d, 0);
    }
    return e;
  }
  releaseRequestTabWindow(e) {
    if (e.disposed) return;
    e.procedure = null;
    e.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    e.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    e.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    let t = e.findChildByName(NewFriendEntityTab.HEADER);
    t?.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    t?.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    t?.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    let r = e.findChildByName(NewFriendEntityTab.ICONS);
    r?.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    r?.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    r?.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    e.findChildByName(NewFriendEntityTab.PROFILE)?.removeEventListener(
      WindowMouseEvent.CLICK,
      this.onProfileMouseEvent,
    );
    e.width = NewFriendRequestTab.WIDTH;
    e.height = NewFriendRequestTab.HEIGHT;
    e.color = NewFriendRequestTab.DEFAULT_COLOR;
    let s = e.findChildByName(NewFriendEntityTab.CANVAS);
    if (s != null) {
      s.bitmap = null;
    }
    let o = e.findChildByTag(NewFriendEntityTab.LABEL);
    if (o != null) {
      o.underline = false;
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
          let r = t.getChildByName(NewFriendRequestTab.REGION_REJECT_TEXT);
          if (r != null) {
            r.textColor = NewFriendRequestTab.REGION_REJECT_COLOR_EXPOSED;
          }
        }
        if (t.name === NewFriendEntityTab.BTN_PROFILE) {
          let r = t.findChildByName("icon");
          if (r != null) {
            r.style = 22;
          }
        }
        if (t.name === NewFriendEntityTab.PROFILE) {
          let r = t.getChildByName("name");
          if (r != null) {
            r.underline = true;
          }
        }
      } else if (e.type === WindowMouseEvent.OUT) {
        if (t.name === NewFriendRequestTab.REGION_REJECT) {
          let r = t.getChildByName(NewFriendRequestTab.REGION_REJECT_TEXT);
          if (r != null) {
            r.textColor = NewFriendRequestTab.REGION_REJECT_COLOR_NORMAL;
          }
        }
        if (t.name === NewFriendEntityTab.BTN_PROFILE) {
          let r = t.findChildByName("icon");
          if (r != null) {
            r.style = 21;
          }
        }
        if (t.name === NewFriendEntityTab.PROFILE) {
          let r = t.getChildByName("name");
          if (r != null) {
            r.underline = false;
          }
        }
      }
    }
  }, "bubbleEventProc");
};
