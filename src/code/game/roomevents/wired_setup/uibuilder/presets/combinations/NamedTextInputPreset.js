var NamedTextInputPreset = class extends WiredUIPreset {
  static {
    __name(this, "NamedTextInputPreset");
  }
  _rowListView;
  _textPreset;
  _textInputPreset;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t, r = false) {
    this._textPreset = this._presetManager.createText(t, new TextParam(TextParam.MODE_STRETCH, r));
    this._textInputPreset = this._presetManager.createTextInput(e);
    this._rowListView = this._presetManager.createSimpleListView(
      false,
      [this._textPreset, this._textInputPreset],
      true,
    );
    this._rowListView.spacing = this._presetWiredStyle.genericHorizontalSpacing;
  }
  get text() {
    return this._textInputPreset.text;
  }
  set text(e) {
    this._textInputPreset.text = e;
  }
  addEventListener(e, callback) {
    this._textInputPreset.addEventListener(e, callback);
  }
  removeEventListener(e, callback) {
    this._textInputPreset.removeEventListener(e, callback);
  }
  hasStaticWidth() {
    return this._textInputPreset.hasStaticWidth();
  }
  get staticWidth() {
    if (this.hasStaticWidth()) return this._rowListView.staticWidth;
    throw new Error("Text input has no static width");
  }
  get window() {
    return this._rowListView.window;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._rowListView.resizeToWidth(e);
  }
  get childPresets() {
    return [this._rowListView];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._rowListView = null;
      this._textPreset = null;
      this._textInputPreset = null;
    }
  }
};
