var AlignRightWrapperPreset = class extends WiredUIPreset {
  static {
    __name(this, "AlignRightWrapperPreset");
  }
  _window;
  _wrappedPreset;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(wrappedPreset) {
    this._window = this._presetManager.createLayout("growing_container_view");
    this._wrappedPreset = wrappedPreset;
    this._window.addChild(this._wrappedPreset.window);
  }
  get window() {
    return this._window;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    if (!this._wrappedPreset.hasStaticWidth())
      throw new Error("Attempting to align UI preset to the right is only possible if a static width is given");
    let staticWidth = this._wrappedPreset.staticWidth;
    this._wrappedPreset.window.x = Math.max(0, width - staticWidth);
    this._wrappedPreset.resizeToWidth(this._wrappedPreset.staticWidth);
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
