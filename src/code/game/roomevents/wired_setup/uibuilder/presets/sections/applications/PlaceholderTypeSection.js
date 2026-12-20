var PlaceholderTypeSection = class extends AbstractSectionPreset {
  static {
    __name(this, "PlaceholderTypeSection");
  }
  _options;
  _delimiterInput;
  constructor(roomEvents, presetManager, wiredStyle) {
    super(roomEvents, presetManager, wiredStyle);
  }
  setupPreset(typeKeyPrefix = null) {
    this._delimiterInput = this._presetManager.createNamedTextInput(
      new TextInputParam("", 5, null, 55),
      this.l("texts.select_delimiter"),
    );
    typeKeyPrefix = typeKeyPrefix == null ? "" : `${typeKeyPrefix}.`;
    this._options = this._presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l(`texts.placeholder_type.${typeKeyPrefix}1`)),
      new RadioButtonParam(1, this.l(`texts.placeholder_type.${typeKeyPrefix}2`), null, this._delimiterInput),
    ]);
    this.initializeSection(this.l("texts.placeholder_type"), this._options);
  }
  get isShowMultiple() {
    return this._options.selected === 1;
  }
  set isShowMultiple(isShowMultiple) {
    this._options.selected = isShowMultiple ? 1 : 0;
  }
  get delimiter() {
    return this.isShowMultiple ? this._delimiterInput.text : "";
  }
  set delimiter(delimiter) {
    this._delimiterInput.text = delimiter;
  }
  get(id) {
    return this._options.get(id);
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._options = null;
      this._delimiterInput = null;
    }
  }
};
