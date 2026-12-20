var LoadingBarWidget = class extends RoomWidgetBase {
  static {
    __name(this, "LoadingBarWidget");
  }
  _window = null;
  _config;
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager, config) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this._config = config;
  }
  dispose() {
    this._window?.dispose();
    this._window = null;
    this._config = null;
    super.dispose();
  }
  registerUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.addEventListener?.(RoomWidgetLoadingBarUpdateEvent.SHOW, this.onShowLoadingBar);
      eventDispatcher.addEventListener?.(RoomWidgetLoadingBarUpdateEvent.HIDE, this.onHideLoadingBar);
      super.registerUpdateEvents(eventDispatcher);
    }
  }
  unregisterUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.removeEventListener?.(RoomWidgetLoadingBarUpdateEvent.SHOW, this.onShowLoadingBar);
      eventDispatcher.removeEventListener?.(RoomWidgetLoadingBarUpdateEvent.HIDE, this.onShowLoadingBar);
      eventDispatcher.removeEventListener?.(RoomWidgetLoadingBarUpdateEvent.HIDE, this.onHideLoadingBar);
    }
  }
  onShowLoadingBar = __name((event) => {
    if (!(event.type !== RoomWidgetLoadingBarUpdateEvent.SHOW || !this.createWindow())) {
      this._window.visible = true;
      this._window.center();
    }
  }, "onShowLoadingBar");
  onHideLoadingBar = __name((event) => {
    if (event.type === RoomWidgetLoadingBarUpdateEvent.HIDE) {
      this._window?.dispose();
      this._window = null;
    }
  }, "onHideLoadingBar");
  createWindow() {
    if (this._window != null) return true;
    let assetByName = this.assets?.getAssetByName("room_loading_bar");
    if (
      assetByName == null ||
      ((this._window = this.windowManager?.buildFromXML(assetByName.content)), this._window == null)
    )
      return false;
    this._window.visible = false;
    let childByName = this._window.findChildByName("region");
    childByName != null;
    let childByName2 = this._window.findChildByName("image");
    if (childByName2 != null) {
      let height = childByName2.height;
      this._window.scale(0, -height);
    }
    return true;
  }
  clickHandler(event) {}
};
