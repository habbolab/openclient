var PlaceholderWidget = class extends RoomWidgetBase {
  static {
    __name(this, "PlaceholderWidget");
  }
  _view = null;
  constructor(e, t, r = null, a = null) {
    super(e, t, r, a);
  }
  dispose() {
    this._view?.dispose();
    this._view = null;
    super.dispose();
  }
  registerUpdateEvents(e) {
    if (e != null) {
      e.addEventListener?.(RoomWidgetShowPlaceholderEvent.SHOW_PLACEHOLDER, this.onShowEvent);
      super.registerUpdateEvents(e);
    }
  }
  unregisterUpdateEvents(e) {
    e?.removeEventListener?.(RoomWidgetShowPlaceholderEvent.SHOW_PLACEHOLDER, this.onShowEvent);
  }
  onShowEvent = __name((e) => {
    this.showInterface();
  }, "onShowEvent");
  showInterface() {
    if (this._view == null) {
      this._view = new PlaceholderView(this.assets, this.windowManager);
    }
    this._view.showWindow();
  }
};
