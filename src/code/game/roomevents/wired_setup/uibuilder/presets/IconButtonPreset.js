var IconButtonPreset = class extends WiredUIPreset {
  static {
    __name(this, "IconButtonPreset");
  }
  _container;
  _onClick = null;
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(e, onClick) {
    this._container = this._presetWiredStyle.createIconButton(e);
    this._onClick = onClick;
    this._container.addEventListener(WindowMouseEvent.CLICK, this.iconClicked);
  }
  iconClicked = __name((...e) => {
    this._onClick?.();
  }, "iconClicked");
  get window() {
    return this._container;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._container.width = e;
  }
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
      this._onClick = null;
    }
  }
};
