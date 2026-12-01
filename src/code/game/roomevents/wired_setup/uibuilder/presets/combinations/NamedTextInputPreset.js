var NamedTextInputPreset = class extends WiredUIPreset {
  static {
    __name(this, "NamedTextInputPreset");
  }
  _container;
  _textPreset;
  _textInputPreset;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t, r = false) {
    this._container = this._presetManager.createLayout("horizontal_list_view");
    this._textPreset = this._presetManager.createText(t, new TextParam(TextParam.MODE_STRETCH, r));
    this._textPreset.window.y = this._presetWiredStyle.namedTextYOffset;
    this._textInputPreset = this._presetManager.createTextInput(e);
    this._textPreset.window.y = this._presetWiredStyle.namedInputOffset;
    this._container.spacing = this._presetWiredStyle.genericHorizontalSpacing;
    this._container.addListItem(this._textPreset.window);
    this._container.addListItem(this._textInputPreset.window);
    this._container.height = Math.max(this._textPreset.window.height, this._textInputPreset.window.height);
  }
  get text() {
    return this._textInputPreset.text;
  }
  set text(e) {
    this._textInputPreset.text = e;
  }
  addEventListener(e, t) {
    this._textInputPreset.addEventListener(e, t);
  }
  removeEventListener(e, t) {
    this._textInputPreset.removeEventListener(e, t);
  }
  hasStaticWidth() {
    return this._textInputPreset.hasStaticWidth();
  }
  get staticWidth() {
    if (this.hasStaticWidth()) return this._container.width;
    throw new Error("Text input has no static width");
  }
  get window() {
    return this._container;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._textPreset.resizeToWidth(this._textPreset.width);
    this._textInputPreset.resizeToWidth(e - this._textInputPreset.window.x);
  }
  get childPresets() {
    return [this._textPreset, this._textInputPreset];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._textPreset = null;
      this._textInputPreset = null;
    }
  }
};
