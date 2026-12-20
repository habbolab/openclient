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
    let childByName = this._window.findChildByName("room_name");
    if (childByName != null) {
      childByName.text = roomData.roomName;
    }
    let childByName2 = this._window.findChildByName("password_input");
    if (childByName2 != null) {
      childByName2.text = "";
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
    let assetByName = this._navigator?.assets.getAssetByName("password_input_xml");
    this._window = this._navigator?.windowManager.buildFromXML(assetByName?.content, 2);
    if (this._window == null) return;
    let childByName = this._window.findChildByName("try");
    let childByName2 = this._window.findChildByName("cancel_region");
    let childByTag = this._window.findChildByTag("close");
    childByName?.addEventListener(WindowMouseEvent.CLICK, this.onTry);
    childByName2?.addEventListener(WindowMouseEvent.CLICK, this.close);
    childByTag?.addEventListener(WindowMouseEvent.CLICK, this.close);
  }
  setInfoText(text) {
    let childByName = this._window?.findChildByName("info");
    if (childByName != null) {
      childByName.caption = text;
    }
  }
  onTry = __name((event) => {
    let childByName = this._window?.findChildByName("password_input");
    if (!(childByName == null || this._roomData == null)) {
      this._navigator?.goToRoom(this._roomData.flatId, true, childByName.text);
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
