var ButtonPreset = class ButtonPreset extends WiredUIPreset {
  static {
    __name(this, "ButtonPreset");
  }
  static MODE_SCALE = 0;
  static MODE_STRETCH = 1;
  _container;
  _onClick = null;
  _mode = 0;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, onClick, mode = 0) {
    this._onClick = onClick;
    this._container = this._presetWiredStyle.createButton();
    this._container.caption = e;
    this._mode = mode;
    this._container.addEventListener(WindowMouseEvent.CLICK, this.buttonClicked);
  }
  buttonClicked = __name((...e) => {
    this._onClick?.();
  }, "buttonClicked");
  set buttonText(e) {
    this._container.caption = e;
  }
  get window() {
    return this._container;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    if (this._mode === ButtonPreset.MODE_SCALE) {
      this._container.limits.minWidth = e;
      this._container.limits.maxWidth = e;
      this._container.width = e;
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
