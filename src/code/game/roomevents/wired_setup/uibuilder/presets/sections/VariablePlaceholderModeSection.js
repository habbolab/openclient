var VariablePlaceholderModeSection = class extends AbstractSectionPreset {
  static {
    __name(this, "VariablePlaceholderModeSection");
  }
  _options;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(title) {
    this._options = this._presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("texts.variable_display_type.1")),
      new RadioButtonParam(
        1,
        this.l("texts.variable_display_type.2"),
        null,
        this._presetManager.createText(this.l("texts.variable_display_type.2.info")).halfBlend().noDisable(),
      ),
    ]);
    this.initializeSection(title, this._options);
  }
  get isTextMode() {
    return this._options.selected === 1;
  }
  set isTextMode(isTextMode) {
    this._options.selected = isTextMode ? 1 : 0;
  }
  get(id) {
    return this._options.get(id);
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._options = null;
    }
  }
};
