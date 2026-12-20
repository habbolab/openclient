var WindowWrapperPreset = class extends WiredUIPreset {
  static {
    __name(this, "WindowWrapperPreset");
  }
  _window;
  _staticWidth = false;
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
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
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._window.width = width;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._window.dispose();
      this._window = null;
    }
  }
};
