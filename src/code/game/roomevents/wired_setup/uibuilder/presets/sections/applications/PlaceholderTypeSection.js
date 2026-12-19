var PlaceholderTypeSection = class extends AbstractSectionPreset {
  static {
    __name(this, "PlaceholderTypeSection");
  }
  _options;
  _delimiterInput;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e = null) {
    this._delimiterInput = this._presetManager.createNamedTextInput(
      new TextInputParam("", 5, null, 55),
      this.l("texts.select_delimiter"),
    );
    e = e == null ? "" : `${e}.`;
    this._options = this._presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l(`texts.placeholder_type.${e}1`)),
      new RadioButtonParam(1, this.l(`texts.placeholder_type.${e}2`), null, this._delimiterInput),
    ]);
    this.initializeSection(this.l("texts.placeholder_type"), this._options);
  }
  get isShowMultiple() {
    return this._options.selected === 1;
  }
  set isShowMultiple(e) {
    this._options.selected = e ? 1 : 0;
  }
  get delimiter() {
    return this.isShowMultiple ? this._delimiterInput.text : "";
  }
  set delimiter(e) {
    this._delimiterInput.text = e;
  }
  get(e) {
    return this._options.get(e);
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._options = null;
      this._delimiterInput = null;
    }
  }
};
