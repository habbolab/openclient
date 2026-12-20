var FloatVerticallyPreset = class extends WiredUIPreset {
  static {
    __name(this, "FloatVerticallyPreset");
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
    this._window.height = 1;
    this._window.width = this._wrappedPreset.window.width;
    this._wrappedPreset.window.setParamFlag(HabboWindowParam.USE_PARENT_GRAPHIC_CONTEXT, false);
  }
  get window() {
    return this._window;
  }
  hasStaticWidth() {
    return this._wrappedPreset.hasStaticWidth();
  }
  get staticWidth() {
    return this._wrappedPreset.staticWidth;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    if (this._wrappedPreset.hasStaticWidth()) {
      this._wrappedPreset.resizeToWidth(this._wrappedPreset.staticWidth);
    } else {
      this._window.width = e;
      this._wrappedPreset.resizeToWidth(e);
    }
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
