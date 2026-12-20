var WindowWrapperPreset = class extends WiredUIPreset {
  static {
    __name(this, "WindowWrapperPreset");
  }
  _window;
  _staticWidth = false;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(window, staticWidth) {
    this._window = window;
    this._staticWidth = staticWidth;
  }
  get window() {
    return this._window;
  }
  hasStaticWidth() {
    return this._staticWidth;
  }
  get staticWidth() {
    return this._staticWidth ? this._window.width : -1;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._window.width = e;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._window.dispose();
      this._window = null;
    }
  }
};
