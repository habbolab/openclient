var SpacerPreset = class extends WiredUIPreset {
  static {
    __name(this, "SpacerPreset");
  }
  _container;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e) {
    this._container = this._presetManager.createLayout("container_view");
    this._container.height = e;
  }
  set backgroundEnabled(e) {
    this._container.background = e;
  }
  set backgroundColor(e) {
    this._container.color = 4278190080 | e;
  }
  get window() {
    return this._container;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._container.width = e;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
    }
  }
};
