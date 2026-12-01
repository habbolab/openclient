var GuestRoomPasswordInput = class {
  constructor(e) {
    this._navigator = e;
  }
  static {
    __name(this, "GuestRoomPasswordInput");
  }
  _window = null;
  _roomData = null;
  show(e, t = null) {
    this._roomData = e;
    if (this._roomData == null || (this.createWindow(), this._window == null)) return;
    if (t != null) {
      t.offset(-(this._window.width / 2), -(this._window.height / 2));
      this._window.setGlobalPosition(t);
    }
    this._window.visible = true;
    this._window.activate();
    let r = this._window.findChildByName("room_name");
    if (r != null) {
      r.text = e.roomName;
    }
    let a = this._window.findChildByName("password_input");
    if (a != null) {
      a.text = "";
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
    let e = this._navigator?.assets.getAssetByName("password_input_xml");
    this._window = this._navigator?.windowManager.buildFromXML(e?.content, 2);
    if (this._window == null) return;
    let t = this._window.findChildByName("try");
    let r = this._window.findChildByName("cancel_region");
    let a = this._window.findChildByTag("close");
    t?.addEventListener(WindowMouseEvent.CLICK, this.onTry);
    r?.addEventListener(WindowMouseEvent.CLICK, this.close);
    a?.addEventListener(WindowMouseEvent.CLICK, this.close);
  }
  setInfoText(e) {
    let t = this._window?.findChildByName("info");
    if (t != null) {
      t.caption = e;
    }
  }
  onTry = __name((e) => {
    let t = this._window?.findChildByName("password_input");
    if (!(t == null || this._roomData == null)) {
      this._navigator?.goToRoom(this._roomData.flatId, true, t.text);
      this.hide();
    }
  }, "onTry");
  close = __name((e) => {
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
