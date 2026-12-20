var PlaceholderWidget = class extends RoomWidgetBase {
  static {
    __name(this, "PlaceholderWidget");
  }
  _view = null;
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection = null, localizationManager = null) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
  }
  dispose() {
    this._view?.dispose();
    this._view = null;
    super.dispose();
  }
  registerUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.addEventListener?.(RoomWidgetShowPlaceholderEvent.SHOW_PLACEHOLDER, this.onShowEvent);
      super.registerUpdateEvents(eventDispatcher);
    }
  }
  unregisterUpdateEvents(eventDispatcher) {
    eventDispatcher?.removeEventListener?.(RoomWidgetShowPlaceholderEvent.SHOW_PLACEHOLDER, this.onShowEvent);
  }
  onShowEvent = __name((event) => {
    this.showInterface();
  }, "onShowEvent");
  showInterface() {
    if (this._view == null) {
      this._view = new PlaceholderView(this.assets, this.windowManager);
    }
    this._view.showWindow();
  }
};
