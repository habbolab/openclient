var LoadingBarWidget = class extends RoomWidgetBase {
  static {
    __name(this, "LoadingBarWidget");
  }
  _window = null;
  _config;
  constructor(e, t, r, a, s) {
    super(e, t, r, a);
    this._config = s;
  }
  dispose() {
    this._window?.dispose();
    this._window = null;
    this._config = null;
    super.dispose();
  }
  registerUpdateEvents(e) {
    if (e != null) {
      e.addEventListener?.(RoomWidgetLoadingBarUpdateEvent.SHOW, this.onShowLoadingBar);
      e.addEventListener?.(RoomWidgetLoadingBarUpdateEvent.HIDE, this.onHideLoadingBar);
      super.registerUpdateEvents(e);
    }
  }
  unregisterUpdateEvents(e) {
    if (e != null) {
      e.removeEventListener?.(RoomWidgetLoadingBarUpdateEvent.SHOW, this.onShowLoadingBar);
      e.removeEventListener?.(RoomWidgetLoadingBarUpdateEvent.HIDE, this.onShowLoadingBar);
      e.removeEventListener?.(RoomWidgetLoadingBarUpdateEvent.HIDE, this.onHideLoadingBar);
    }
  }
  onShowLoadingBar = __name((e) => {
    if (!(e.type !== RoomWidgetLoadingBarUpdateEvent.SHOW || !this.createWindow())) {
      this._window.visible = true;
      this._window.center();
    }
  }, "onShowLoadingBar");
  onHideLoadingBar = __name((e) => {
    if (e.type === RoomWidgetLoadingBarUpdateEvent.HIDE) {
      this._window?.dispose();
      this._window = null;
    }
  }, "onHideLoadingBar");
  createWindow() {
    if (this._window != null) return true;
    let e = this.assets?.getAssetByName("room_loading_bar");
    if (e == null || ((this._window = this.windowManager?.buildFromXML(e.content)), this._window == null)) return false;
    this._window.visible = false;
    let t = this._window.findChildByName("region");
    t != null;
    let r = this._window.findChildByName("image");
    if (r != null) {
      let a = r.height;
      this._window.scale(0, -a);
    }
    return true;
  }
  clickHandler(e) {}
};
