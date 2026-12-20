var MoveFurniTo = class extends DefaultActionType {
  static {
    __name(this, "MoveFurniTo");
  }
  _directionGroup = null;
  _slider = null;
  get code() {
    return ActionTypeCodes.MOVE_FURNI_TO;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._directionGroup = presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("movefurni.0")),
      new RadioButtonParam(2, this.l("movefurni.2")),
      new RadioButtonParam(4, this.l("movefurni.4")),
      new RadioButtonParam(6, this.l("movefurni.6")),
    ]);
    this._directionGroup.selected = 0;
    this._slider = presetManager.createSliderSection(
      "wiredfurni.params.emptytiles",
      "tiles",
      SliderSection.CONVERTER_ECHO,
      1,
      5,
      1,
    );
    this._slider.value = 1;
    wiredUIBuilder.addElements(presetManager.createSection(this.l("movefurni"), this._directionGroup), this._slider);
  }
  onEditStart(triggerable) {
    this._directionGroup.selected = triggerable.intParams[0] ?? 0;
    this._slider.value = triggerable.intParams[1] ?? 1;
  }
  readIntParamsFromForm() {
    return [this._directionGroup.selected, this._slider.value];
  }
  furniSelectionTitle(selectionIndex) {
    return `wiredfurni.params.sources.furni.title.mv.${selectionIndex}`;
  }
};
