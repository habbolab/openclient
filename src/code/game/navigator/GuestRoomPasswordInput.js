var GuestRoomPasswordInput = class {
  constructor(navigator) {
    this._navigator = navigator;
  }
  static {
    __name(this, "GuestRoomPasswordInput");
  }
  _window = null;
  _roomData = null;
  show(roomData, position = null) {
    this._roomData = roomData;
    if (this._roomData == null || (this.createWindow(), this._window == null)) return;
    if (position != null) {
      position.offset(-(this._window.width / 2), -(this._window.height / 2));
      this._window.setGlobalPosition(position);
    }
    this._window.visible = true;
    this._window.activate();
    let roomName = this._window.findChildByName("room_name");
    if (roomName != null) {
      roomName.text = roomData.roomName;
    }
    let passwordInput = this._window.findChildByName("password_input");
    if (passwordInput != null) {
      passwordInput.text = "";
    }
    this.setInfoText("${navigator.password.info}");
  }
  showRetry() {
    if (this._roomData != null) {
      this.show(this._roomData);
      this.setInfoText("${navigator.password.retryinfo}");
    }
  }
  dispose() {
    this._window?.dispose();
    this._window = null;
    this._navigator = null;
    this._roomData = null;
  }
  createWindow() {
    if (this._window != null) return;
    let passwordInputXml = this._navigator?.assets.getAssetByName("password_input_xml");
    this._window = this._navigator?.windowManager.buildFromXML(passwordInputXml?.content, 2);
    if (this._window == null) return;
    let childByName = this._window.findChildByName("try");
    let cancelRegion = this._window.findChildByName("cancel_region");
    let close = this._window.findChildByTag("close");
    childByName?.addEventListener(WindowMouseEvent.CLICK, this.onTry);
    cancelRegion?.addEventListener(WindowMouseEvent.CLICK, this.close);
    close?.addEventListener(WindowMouseEvent.CLICK, this.close);
  }
  setInfoText(text) {
    let info = this._window?.findChildByName("info");
    if (info != null) {
      info.caption = text;
    }
  }
  onTry = __name((event) => {
    let passwordInput = this._window?.findChildByName("password_input");
    if (!(passwordInput == null || this._roomData == null)) {
      this._navigator?.goToRoom(this._roomData.flatId, true, passwordInput.text);
      this.hide();
    }
  }, "onTry");
  close = __name((event) => {
    if (this._window != null) {
      this._window.dispose();
      this._window = null;
    }
  }, "close");
  hide() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
};
