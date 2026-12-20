var NamedNumberInputPreset = class extends WiredUIPreset {
  static {
    __name(this, "NamedNumberInputPreset");
  }
  _container;
  _textPreset;
  _numberInput;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t, r = false) {
    this._container = this._presetManager.createLayout("horizontal_list_view");
    this._textPreset = this._presetManager.createText(t, new TextParam(TextParam.MODE_STRETCH, r));
    this._textPreset.window.y = this._presetWiredStyle.namedTextYOffset;
    this._numberInput = this._presetManager.createNumberInput(e);
    this._textPreset.window.y = this._presetWiredStyle.namedInputOffset;
    this._container.spacing = this._presetWiredStyle.genericHorizontalSpacing;
    this._container.addListItem(this._textPreset.window);
    this._container.addListItem(this._numberInput.window);
    this._container.height = Math.max(this._textPreset.window.height, this._numberInput.window.height);
  }
  get value() {
    return this._numberInput.value;
  }
  set value(e) {
    this._numberInput.value = e;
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
  set nameWidth(e) {
    this._textPreset.width = e;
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
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._textPreset.resizeToWidth(this._textPreset.width);
    this._numberInput.resizeToWidth(e - this._numberInput.window.x);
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
