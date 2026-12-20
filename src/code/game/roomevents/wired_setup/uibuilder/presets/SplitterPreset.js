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
