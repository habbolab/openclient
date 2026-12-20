var SpacerPreset = class extends WiredUIPreset {
  static {
    __name(this, "SpacerPreset");
  }
  _container;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(height) {
    this._container = this._presetManager.createLayout("container_view");
    this._container.height = height;
  }
  set backgroundEnabled(enabled) {
    this._container.background = enabled;
  }
  set backgroundColor(color) {
    this._container.color = 4278190080 | color;
  }
  get window() {
    return this._container;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._container.width = width;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
    }
  }
};
