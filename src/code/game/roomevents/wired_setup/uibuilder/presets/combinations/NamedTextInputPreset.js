var NamedTextInputPreset = class extends WiredUIPreset {
  static {
    __name(this, "NamedTextInputPreset");
  }
  _rowListView;
  _textPreset;
  _textInputPreset;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(textInputParam, text, bold = false) {
    this._textPreset = this._presetManager.createText(text, new TextParam(TextParam.MODE_STRETCH, bold));
    this._textInputPreset = this._presetManager.createTextInput(textInputParam);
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
  set text(text) {
    this._textInputPreset.text = text;
  }
  addEventListener(eventType, callback) {
    this._textInputPreset.addEventListener(eventType, callback);
  }
  removeEventListener(eventType, callback) {
    this._textInputPreset.removeEventListener(eventType, callback);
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
  resizeToWidth(expectedWidth) {
    super.resizeToWidth(expectedWidth);
    this._rowListView.resizeToWidth(expectedWidth);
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
