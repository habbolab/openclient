var SplitterPreset = class extends WiredUIPreset {
  static {
    __name(this, "SplitterPreset");
  }
  _window;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset() {
    this._window = this._presetWiredStyle.createSplitterView();
  }
  get window() {
    return this._window;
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
