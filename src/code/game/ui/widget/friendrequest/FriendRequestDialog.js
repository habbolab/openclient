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
  constructor(widget, requestId, userId, userName) {
    this._widget = widget;
    this._requestId = requestId;
    this._userId = userId;
    this._userName = userName;
  }
  dispose() {
    this._widget = null;
    this._window?.dispose();
    this._window = null;
  }
  addMouseClickListener(windowModel, callback) {
    if (windowModel != null) {
      windowModel.setParamFlag(HabboWindowParam.INPUT_EVENT_PROCESSOR, true);
      windowModel.addEventListener(WindowMouseEvent.CLICK, callback);
    }
  }
  createWindow() {
    if (this._widget?.assets == null || this._widget.windowManager == null) return;
    let assetByName = this._widget.assets.getAssetByName("instant_friend_request");
    if (
      assetByName == null ||
      ((this._window = this._widget.windowManager.buildFromXML(assetByName.content, 0)), this._window == null)
    )
      return;
    this._window.addEventListener(WindowEvent.WINDOW_EVENT_DEACTIVATED, this.onDeactivated);
    let childByName = this._window.findChildByName("profile_region");
    if (childByName != null) {
      childByName.procedure = this.onProfile;
      childByName.toolTipCaption =
        this._widget.localizations?.getLocalization("infostand.profile.link.tooltip", "") ?? "";
      childByName.toolTipDelay = 100;
    }
    let childByName2 = this._window.findChildByName("text");
    if (childByName2 != null) {
      childByName2.text =
        this._widget.localizations?.registerParameter("widget.friendrequest.from", "username", this._userName) ?? "";
    }
    this.addMouseClickListener(this._window.findChildByName("accept_button"), this.onAccept);
    this.addMouseClickListener(this._window.findChildByName("decline_button"), this.onDecline);
    this.addMouseClickListener(this._window.findChildByName("close_button"), this.onClose);
    let childByName3 = this._window.findChildByName("profile_icon");
    if (childByName3 != null) {
      childByName3.procedure = this.onProfileIcon;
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
  setImageAsset(bitmapWrapperController, t) {
    if (bitmapWrapperController == null || this._widget?.assets == null) return;
    let content = this._widget.assets.getAssetByName(t)?.content;
    if (content != null) {
      bitmapWrapperController.bitmap?.dispose();
      bitmapWrapperController.bitmap = new BitmapData(
        bitmapWrapperController.width,
        bitmapWrapperController.height,
        true,
        0,
      );
      bitmapWrapperController.bitmap.draw(content);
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
    let flashPoint = new FlashPoint(e.left + e.width / 2 - this._window.width / 2, e.top - this._window.height + 10);
    let a = FlashPoint.distance(this._window.position, flashPoint);
    if (t && a > 5) {
      let s = FlashPoint.interpolate(this._window.position, flashPoint, 0.5);
      this._window.x = s.x;
      this._window.y = s.y;
    } else {
      this._window.x = flashPoint.x;
      this._window.y = flashPoint.y;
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
