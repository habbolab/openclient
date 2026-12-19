var VariablePlaceholderModeSection = class extends AbstractSectionPreset {
  static {
    __name(this, "VariablePlaceholderModeSection");
  }
  _options;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e) {
    this._options = this._presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("texts.variable_display_type.1")),
      new RadioButtonParam(
        1,
        this.l("texts.variable_display_type.2"),
        null,
        this._presetManager.createText(this.l("texts.variable_display_type.2.info")).halfBlend().noDisable(),
      ),
    ]);
    this.initializeSection(e, this._options);
  }
  get isTextMode() {
    return this._options.selected === 1;
  }
  set isTextMode(e) {
    this._options.selected = e ? 1 : 0;
  }
  get(e) {
    return this._options.get(e);
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._options = null;
    }
  }
};
