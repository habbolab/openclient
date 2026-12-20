var ButtonPreset = class ButtonPreset extends WiredUIPreset {
  static {
    __name(this, "ButtonPreset");
  }
  static MODE_SCALE = 0;
  static MODE_STRETCH = 1;
  _container;
  _onClick = null;
  _mode = 0;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(caption, onClick, mode = 0) {
    this._onClick = onClick;
    this._container = this._presetWiredStyle.createButton();
    this._container.caption = caption;
    this._mode = mode;
    this._container.addEventListener(WindowMouseEvent.CLICK, this.buttonClicked);
  }
  buttonClicked = __name((...args) => {
    this._onClick?.();
  }, "buttonClicked");
  set buttonText(text) {
    this._container.caption = text;
  }
  get window() {
    return this._container;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    if (this._mode === ButtonPreset.MODE_SCALE) {
      this._container.limits.minWidth = width;
      this._container.limits.maxWidth = width;
      this._container.width = width;
    }
  }
  hasStaticWidth() {
    return this._mode === ButtonPreset.MODE_STRETCH;
  }
  get staticWidth() {
    return this._mode === ButtonPreset.MODE_STRETCH ? this._container.width : -1;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._onClick = null;
    }
  }
};
