var RoomHopperNetworkWidget = class {
  constructor(landingView) {
    this._landingView = landingView;
  }
  static {
    __name(this, "RoomHopperNetworkWidget");
  }
  _container = null;
  _disposed = false;
  _roomNetworkId = 0;
  get container() {
    return this._container;
  }
  get disposed() {
    return this._disposed;
  }
  initialize() {
    this._container = this._landingView?.getXmlWindow("room_hopper_network");
    this._roomNetworkId = this._landingView?.getInteger("landing.view.roomhopper.network.id", 0) ?? 0;
    let childByName = this._container?.findChildByName("bitmap");
    if (childByName != null) {
      childByName.assetUri = this._landingView?.getProperty("landing.view.roomhopper.image.uri") ?? "";
    }
    this._container?.findChildByName("button")?.addEventListener(WindowMouseEvent.CLICK, this.onRoomForwardButton);
  }
  refresh() {}
  dispose() {
    if (!this.disposed) {
      this._container?.dispose();
      this._container = null;
      this._landingView = null;
      this._disposed = true;
    }
  }
  set settings(commonWidgetSettings) {
    WidgetContainerLayout.applyCommonWidgetSettings(this._container, commonWidgetSettings);
  }
  onRoomForwardButton = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._landingView?.navigator?.goToRoomNetwork(this._roomNetworkId, false);
    }
  }, "onRoomForwardButton");
};
