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
    let instantFriendRequest = this._widget.assets.getAssetByName("instant_friend_request");
    if (
      instantFriendRequest == null ||
      ((this._window = this._widget.windowManager.buildFromXML(instantFriendRequest.content, 0)), this._window == null)
    )
      return;
    this._window.addEventListener(WindowEvent.WINDOW_EVENT_DEACTIVATED, this.onDeactivated);
    let profileRegion = this._window.findChildByName("profile_region");
    if (profileRegion != null) {
      profileRegion.procedure = this.onProfile;
      profileRegion.toolTipCaption =
        this._widget.localizations?.getLocalization("infostand.profile.link.tooltip", "") ?? "";
      profileRegion.toolTipDelay = 100;
    }
    let text = this._window.findChildByName("text");
    if (text != null) {
      text.text =
        this._widget.localizations?.registerParameter("widget.friendrequest.from", "username", this._userName) ?? "";
    }
    this.addMouseClickListener(this._window.findChildByName("accept_button"), this.onAccept);
    this.addMouseClickListener(this._window.findChildByName("decline_button"), this.onDecline);
    this.addMouseClickListener(this._window.findChildByName("close_button"), this.onClose);
    let profileIcon = this._window.findChildByName("profile_icon");
    if (profileIcon != null) {
      profileIcon.procedure = this.onProfileIcon;
    }
    this._window.procedure = this.windowEventHandler;
    this._window.visible = false;
  }
  windowEventHandler = __name((event) => {
    if (event != null)
      switch (event.type) {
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
  setImageAsset(bitmapWrapperController, assetName) {
    if (bitmapWrapperController == null || this._widget?.assets == null) return;
    let content = this._widget.assets.getAssetByName(assetName)?.content;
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
  set targetRect(rectangle) {
    if (rectangle == null) {
      this._widget?.ignoreRequest(this._requestId);
      return;
    }
    if (this._isMouseOver || this._friendRequestDialogIsMouseDown) return;
    let windowExisted = true;
    if (this._window == null) {
      this.createWindow();
      windowExisted = false;
    }
    if (this._window == null) return;
    let flashPoint = new FlashPoint(
      rectangle.left + rectangle.width / 2 - this._window.width / 2,
      rectangle.top - this._window.height + 10,
    );
    let distance = FlashPoint.distance(this._window.position, flashPoint);
    if (windowExisted && distance > 5) {
      let position = FlashPoint.interpolate(this._window.position, flashPoint, 0.5);
      this._window.x = position.x;
      this._window.y = position.y;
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
  onDeactivated = __name((event) => {
    this._wasDeactivated = true;
  }, "onDeactivated");
  onClose = __name((event) => {
    this._widget?.ignoreRequest(this._requestId);
  }, "onClose");
  onAccept = __name((event) => {
    this._widget?.acceptRequest(this._requestId);
  }, "onAccept");
  onDecline = __name((event) => {
    this._widget?.declineRequest(this._requestId);
  }, "onDecline");
  onProfile = __name((event) => {
    if (this._window == null || this._widget == null) return;
    let textWindow;
    if (event.type === WindowMouseEvent.CLICK) {
      this._widget.showProfile(this._userId, "instantFriendRequest_name");
    }
    if (event.type === WindowMouseEvent.OVER) {
      textWindow = this._window.findChildByName("text");
      if (textWindow != null) {
        textWindow.underline = true;
      }
    }
    if (event.type === WindowMouseEvent.OUT) {
      textWindow = this._window.findChildByName("text");
      if (textWindow != null) {
        textWindow.underline = false;
      }
    }
  }, "onProfile");
  onProfileIcon = __name((event) => {
    if (this._window == null || this._widget == null) return;
    let iconWindow;
    if (event.type === WindowMouseEvent.CLICK) {
      this._widget.showProfile(this._userId, "instantFriendRequest_icon");
    }
    if (event.type === WindowMouseEvent.OVER) {
      iconWindow = this._window.findChildByName("profile_icon");
      if (iconWindow != null) {
        iconWindow.style = 22;
        iconWindow.invalidate();
      }
    }
    if (event.type === WindowMouseEvent.OUT) {
      iconWindow = this._window.findChildByName("profile_icon");
      if (iconWindow != null) {
        iconWindow.style = 21;
        iconWindow.invalidate();
      }
    }
  }, "onProfileIcon");
};
