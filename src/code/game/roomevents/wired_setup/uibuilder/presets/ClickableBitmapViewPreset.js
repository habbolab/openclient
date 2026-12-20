var ClickableBitmapViewPreset = class extends WiredUIPreset {
  static {
    __name(this, "ClickableBitmapViewPreset");
  }
  _bitmapViewPreset;
  _region;
  _onClick = null;
  _width = 0;
  _height = 0;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(onClick) {
    this._onClick = onClick;
    this._bitmapViewPreset = this._presetManager.createBitmapViewPreset();
    this._bitmapViewPreset.window.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, false);
    this._region = this._roomEvents.windowManager.create(
      "clickable_bitmap_view",
      WindowType.WINDOW_TYPE_REGION,
      WindowStyle.WINDOW_STYLE_DEFAULT,
      WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR | WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT,
      new FlashRectangle(0, 0, 1, 1),
    );
    this._region.mouseThreshold = 0;
    this._region.addChild(this._bitmapViewPreset.window);
    this._region.addEventListener(WindowMouseEvent.CLICK, this.onWindowClick);
  }
  get bitmapWindow() {
    return this._bitmapViewPreset.bitmapWindow;
  }
  setBitmapSize(width, height) {
    this._width = width | 0;
    this._height = height | 0;
    this._bitmapViewPreset.setBitmapSize(this._width, this._height);
    this.resizeToWidth(this._width);
  }
  onWindowClick = __name((...args) => {
    this._onClick?.(args[0]);
  }, "onWindowClick");
  get window() {
    return this._region;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._bitmapViewPreset.resizeToWidth(this._width);
    this._region.width = this._width;
    this._region.height = this._height;
  }
  hasStaticWidth() {
    return true;
  }
  get staticWidth() {
    return this._width;
  }
  get childPresets() {
    return [this._bitmapViewPreset];
  }
  dispose() {
    if (!this.disposed) {
      this._region.removeEventListener(WindowMouseEvent.CLICK, this.onWindowClick);
      super.dispose();
      this._region.dispose();
      this._bitmapViewPreset = this._region = null;
      this._onClick = null;
    }
  }
};
