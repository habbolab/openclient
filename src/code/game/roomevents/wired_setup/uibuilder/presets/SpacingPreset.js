var SpacingPreset = class extends WiredUIPreset {
  static {
    __name(this, "SpacingPreset");
  }
  _container;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t) {
    this._container = this._presetManager.createLayout("container_view");
    if (e) {
      this._container.height = t;
    } else {
      this._container.width = t;
    }
  }
  get window() {
    return this._container;
  }
  resizeToWidth(e) {}
  hasStaticWidth() {
    return true;
  }
  get staticWidth() {
    return this._container.width;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
    }
  }
};
