var SpacingPreset = class extends WiredUIPreset {
  static {
    __name(this, "SpacingPreset");
  }
  _container;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(vertical, size) {
    this._container = this._presetManager.createLayout("container_view");
    if (vertical) {
      this._container.height = size;
    } else {
      this._container.width = size;
    }
  }
  get window() {
    return this._container;
  }
  resizeToWidth(width) {}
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
