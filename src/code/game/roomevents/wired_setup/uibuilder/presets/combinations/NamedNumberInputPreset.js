var NamedNumberInputPreset = class extends WiredUIPreset {
  static {
    __name(this, "NamedNumberInputPreset");
  }
  _container;
  _textPreset;
  _numberInput;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(numberInputParam, text, bold = false) {
    this._container = this._presetManager.createLayout("horizontal_list_view");
    this._textPreset = this._presetManager.createText(text, new TextParam(TextParam.MODE_STRETCH, bold));
    this._textPreset.window.y = this._presetWiredStyle.namedTextYOffset;
    this._numberInput = this._presetManager.createNumberInput(numberInputParam);
    this._textPreset.window.y = this._presetWiredStyle.namedInputOffset;
    this._container.spacing = this._presetWiredStyle.genericHorizontalSpacing;
    this._container.addListItem(this._textPreset.window);
    this._container.addListItem(this._numberInput.window);
    this._container.height = Math.max(this._textPreset.window.height, this._numberInput.window.height);
  }
  get value() {
    return this._numberInput.value;
  }
  set value(value) {
    this._numberInput.value = value;
  }
  reset() {
    this._numberInput.reset();
  }
  set onValueChange(callback) {
    this._numberInput.onValueChange = callback;
  }
  get nameWidth() {
    return this._textPreset.width;
  }
  set nameWidth(nameWidth) {
    this._textPreset.width = nameWidth;
    this._container.arrangeListItems();
  }
  hasStaticWidth() {
    return this._numberInput.hasStaticWidth();
  }
  get staticWidth() {
    if (this.hasStaticWidth()) return this._container.width;
    throw new Error("Named number input has no static width");
  }
  get window() {
    return this._container;
  }
  resizeToWidth(expectedWidth) {
    super.resizeToWidth(expectedWidth);
    this._textPreset.resizeToWidth(this._textPreset.width);
    this._numberInput.resizeToWidth(expectedWidth - this._numberInput.window.x);
  }
  get childPresets() {
    return [this._textPreset, this._numberInput];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._textPreset = null;
      this._numberInput = null;
    }
  }
};
