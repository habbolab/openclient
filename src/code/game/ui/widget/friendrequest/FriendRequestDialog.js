var FriendRequestDialog = class {
  static {
    __name(this, "FriendRequestDialog");
  }
  _window = null;
  _widget;
  _requestId;
  _userId;
  _userName;
  _isMouseOver = false;
  _friendRequestDialogIsMouseDown = false;
  _wasDeactivated = false;
  constructor(e, t, r, a) {
    this._widget = e;
    this._requestId = t;
    this._userId = r;
    this._userName = a;
  }
  dispose() {
    this._widget = null;
    this._window?.dispose();
    this._window = null;
  }
  addMouseClickListener(e, t) {
    if (e != null) {
      e.setParamFlag(HabboWindowParam.INPUT_EVENT_PROCESSOR, true);
      e.addEventListener(WindowMouseEvent.CLICK, t);
    }
  }
  createWindow() {
    if (this._widget?.assets == null || this._widget.windowManager == null) return;
    let e = this._widget.assets.getAssetByName("instant_friend_request");
    if (e == null || ((this._window = this._widget.windowManager.buildFromXML(e.content, 0)), this._window == null))
      return;
    this._window.addEventListener(WindowEvent.WINDOW_EVENT_DEACTIVATED, this.onDeactivated);
    let t = this._window.findChildByName("profile_region");
    if (t != null) {
      t.procedure = this.onProfile;
      t.toolTipCaption = this._widget.localizations?.getLocalization("infostand.profile.link.tooltip", "") ?? "";
      t.toolTipDelay = 100;
    }
    let r = this._window.findChildByName("text");
    if (r != null) {
      r.text =
        this._widget.localizations?.registerParameter("widget.friendrequest.from", "username", this._userName) ?? "";
    }
    this.addMouseClickListener(this._window.findChildByName("accept_button"), this.onAccept);
    this.addMouseClickListener(this._window.findChildByName("decline_button"), this.onDecline);
    this.addMouseClickListener(this._window.findChildByName("close_button"), this.onClose);
    let a = this._window.findChildByName("profile_icon");
    if (a != null) {
      a.procedure = this.onProfileIcon;
    }
    this._window.procedure = this.windowEventHandler;
    this._window.visible = false;
  }
  windowEventHandler = __name((e) => {
    if (e != null)
      switch (e.type) {
        case WindowMouseEvent.OVER:
          this._isMouseOver = true;
          break;
        case WindowMouseEvent.OUT:
          this._isMouseOver = false;
          break;
        case WindowMouseEvent.DOWN:
          this._friendRequestDialogIsMouseDown = true;
          break;
        case WindowMouseEvent.UP:
        case WindowMouseEvent.UP_OUTSIDE:
          this._friendRequestDialogIsMouseDown = false;
          break;
      }
  }, "windowEventHandler");
  setImageAsset(e, t) {
    if (e == null || this._widget?.assets == null) return;
    let a = this._widget.assets.getAssetByName(t)?.content;
    if (a != null) {
      e.bitmap?.dispose();
      e.bitmap = new BitmapData(e.width, e.height, true, 0);
      e.bitmap.draw(a);
    }
  }
  get userId() {
    return this._userId;
  }
  show() {
    if (this._window != null) {
      this._window.visible = true;
      this._window.activate();
    }
  }
  set targetRect(e) {
    if (e == null) {
      this._widget?.ignoreRequest(this._requestId);
      return;
    }
    if (this._isMouseOver || this._friendRequestDialogIsMouseDown) return;
    let t = true;
    if (this._window == null) {
      this.createWindow();
      t = false;
    }
    if (this._window == null) return;
    let r = new FlashPoint(e.left + e.width / 2 - this._window.width / 2, e.top - this._window.height + 10);
    let a = FlashPoint.distance(this._window.position, r);
    if (t && a > 5) {
      let s = FlashPoint.interpolate(this._window.position, r, 0.5);
      this._window.x = s.x;
      this._window.y = s.y;
    } else {
      this._window.x = r.x;
      this._window.y = r.y;
    }
    if (!this._window.visible) {
      this.show();
    }
    if (this._wasDeactivated) {
      this.show();
      this._wasDeactivated = false;
    }
  }
  onDeactivated = __name((e) => {
    this._wasDeactivated = true;
  }, "onDeactivated");
  onClose = __name((e) => {
    this._widget?.ignoreRequest(this._requestId);
  }, "onClose");
  onAccept = __name((e) => {
    this._widget?.acceptRequest(this._requestId);
  }, "onAccept");
  onDecline = __name((e) => {
    this._widget?.declineRequest(this._requestId);
  }, "onDecline");
  onProfile = __name((e) => {
    if (this._window == null || this._widget == null) return;
    let t;
    if (e.type === WindowMouseEvent.CLICK) {
      this._widget.showProfile(this._userId, "instantFriendRequest_name");
    }
    if (e.type === WindowMouseEvent.OVER) {
      t = this._window.findChildByName("text");
      if (t != null) {
        t.underline = true;
      }
    }
    if (e.type === WindowMouseEvent.OUT) {
      t = this._window.findChildByName("text");
      if (t != null) {
        t.underline = false;
      }
    }
  }, "onProfile");
  onProfileIcon = __name((e) => {
    if (this._window == null || this._widget == null) return;
    let t;
    if (e.type === WindowMouseEvent.CLICK) {
      this._widget.showProfile(this._userId, "instantFriendRequest_icon");
    }
    if (e.type === WindowMouseEvent.OVER) {
      t = this._window.findChildByName("profile_icon");
      if (t != null) {
        t.style = 22;
        t.invalidate();
      }
    }
    if (e.type === WindowMouseEvent.OUT) {
      t = this._window.findChildByName("profile_icon");
      if (t != null) {
        t.style = 21;
        t.invalidate();
      }
    }
  }, "onProfileIcon");
};
