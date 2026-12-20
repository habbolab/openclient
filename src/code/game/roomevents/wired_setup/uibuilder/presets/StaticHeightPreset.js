var StaticHeightPreset = class extends WiredUIPreset {
  static {
    __name(this, "StaticHeightPreset");
  }
  _window;
  _wrappedPreset;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(wrappedPreset, height) {
    this._window = this._presetManager.createLayout("container_view");
    this._wrappedPreset = wrappedPreset;
    this._window.addChild(this._wrappedPreset.window);
    this._window.height = height;
  }
  get window() {
    return this._window;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._window.width = width;
    this._wrappedPreset.resizeToWidth(width);
  }
  get childPresets() {
    return [this._wrappedPreset];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._window.dispose();
      this._window = null;
      this._wrappedPreset = null;
    }
  }
};
