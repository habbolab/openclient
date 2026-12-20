var BitmapViewPreset = class extends WiredUIPreset {
  static {
    __name(this, "BitmapViewPreset");
  }
  _window;
  _width = 0;
  _height = 0;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(useOwnGraphicContext = false) {
    this._window = this._presetManager.createLayout("bitmap_wrapper_view");
    if (useOwnGraphicContext) {
      this._window.setParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT, false);
    }
  }
  get bitmapWindow() {
    return this._window;
  }
  get window() {
    return this._window;
  }
  hasStaticWidth() {
    return true;
  }
  get staticWidth() {
    return this._width;
  }
  setBitmapSize(width, height) {
    this._width = width;
    this._height = height;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._window.width = this._width;
    this._window.height = this._height;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._window.dispose();
      this._window = null;
    }
  }
};
