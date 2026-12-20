var AlignCenterWrapperPreset = class extends WiredUIPreset {
  static {
    __name(this, "AlignCenterWrapperPreset");
  }
  _window;
  _wrappedPreset;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(wrappedPreset) {
    this._window = this._presetManager.createLayout("container_view");
    this._wrappedPreset = wrappedPreset;
    this._window.addChild(this._wrappedPreset.window);
  }
  get window() {
    return this._window;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._window.width = width;
    let wrappedWidth;
    if (this._wrappedPreset.hasStaticWidth()) {
      this._wrappedPreset.resizeToWidth(this._wrappedPreset.staticWidth);
      wrappedWidth = this._wrappedPreset.staticWidth;
    } else {
      this._wrappedPreset.resizeToWidth(width);
      wrappedWidth = this._wrappedPreset.window.width;
    }
    this._wrappedPreset.window.x = Math.max(0, width / 2 - wrappedWidth / 2);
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
