var BottomBackgroundBorder = class {
  static {
    __name(this, "BottomBackgroundBorder");
  }
  _window;
  _disposed = false;
  constructor(toolbar) {
    this._window = toolbar.windowManager.buildFromXML(
      toolbar.assets.getAssetByName("bottom_background_border_xml")?.content,
    );
    if (this._window == null) throw new Error("Failed to construct bottom background border from XML.");
    this._window.procedure = this.onWindowEvent;
    this.updatePosition();
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._window?.dispose();
      this._window = null;
      this._disposed = true;
    }
  }
  onWindowEvent = __name((event, window) => {
    if (event.type === WindowEvent.WINDOW_EVENT_PARENT_RESIZED) {
      this.updatePosition();
    }
  }, "onWindowEvent");
  updatePosition() {
    if (this._window != null) {
      this._window.position = new FlashPoint(-10, this._window.desktop.height - (this._window.height - 3));
      this._window.width = this._window.desktop.width + 20;
    }
  }
};
