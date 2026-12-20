var SetFurniAltitude = class extends DefaultActionType {
  static {
    __name(this, "SetFurniAltitude");
  }
  _altitudeSlider = null;
  _operatorGroup = null;
  get code() {
    return ActionTypeCodes.SET_FURNI_ALTITUDE;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._altitudeSlider = presetManager.createSliderSection(
      "wiredfurni.params.setaltitude",
      "altitude",
      new SliderValueHundredth(),
      0,
      8e3,
      1,
    );
    this._altitudeSlider.value = 0;
    this._operatorGroup = presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("operator.0")),
      new RadioButtonParam(1, this.l("operator.1")),
      new RadioButtonParam(2, this.l("operator.2")),
    ]);
    wiredUIBuilder.addElements(
      presetManager.createSection(this.l("choose_type"), this._operatorGroup),
      this._altitudeSlider,
    );
  }
  onEditStart(triggerable) {
    this._altitudeSlider.value = triggerable.intParams[0] ?? 0;
    this._operatorGroup.selected = triggerable.intParams[1] ?? 0;
  }
  readIntParamsFromForm() {
    return [this._altitudeSlider.value, this._operatorGroup.selected];
  }
};
