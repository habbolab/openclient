var TextualButtonPreset = class extends WiredUIPreset {
  static {
    __name(this, "TextualButtonPreset");
  }
  _container;
  _textPreset;
  _messageListener = null;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, messageListener) {
    this._messageListener = messageListener;
    this._container = this._presetManager.createLayout("growing_container_view");
    this._textPreset = this._presetManager.createText(e, new TextParam(TextParam.MODE_STRETCH, false, 0, true));
    this._container.addChild(this._textPreset.window);
    this._container.addEventListener(WindowMouseEvent.CLICK, this.onClick);
    this._container.mouseThreshold = 0;
  }
  set text(e) {
    this._textPreset.text = e;
  }
  onClick = __name((...e) => {
    this._messageListener?.();
  }, "onClick");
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
  get childPresets() {
    return [this._textPreset];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._textPreset = null;
      this._messageListener = null;
    }
  }
};
