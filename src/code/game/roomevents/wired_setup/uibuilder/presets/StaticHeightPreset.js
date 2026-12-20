var StaticHeightPreset = class extends WiredUIPreset {
  static {
    __name(this, "StaticHeightPreset");
  }
  _window;
  _wrappedPreset;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(wrappedPreset, t) {
    this._window = this._presetManager.createLayout("container_view");
    this._wrappedPreset = wrappedPreset;
    this._window.addChild(this._wrappedPreset.window);
    this._window.height = t;
  }
  get window() {
    return this._window;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._window.width = e;
    this._wrappedPreset.resizeToWidth(e);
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
