var AlignCenterWrapperPreset = class extends WiredUIPreset {
  static {
    __name(this, "AlignCenterWrapperPreset");
  }
  _window;
  _wrappedPreset;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(wrappedPreset) {
    this._window = this._presetManager.createLayout("container_view");
    this._wrappedPreset = wrappedPreset;
    this._window.addChild(this._wrappedPreset.window);
  }
  get window() {
    return this._window;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._window.width = e;
    let t;
    if (this._wrappedPreset.hasStaticWidth()) {
      this._wrappedPreset.resizeToWidth(this._wrappedPreset.staticWidth);
      t = this._wrappedPreset.staticWidth;
    } else {
      this._wrappedPreset.resizeToWidth(e);
      t = this._wrappedPreset.window.width;
    }
    this._wrappedPreset.window.x = Math.max(0, e / 2 - t / 2);
    this._window.height = this._wrappedPreset.window.height;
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
