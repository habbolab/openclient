var FurniWithAltitude = class extends DefaultSelectorType {
  static {
    __name(this, "FurniWithAltitude");
  }
  _furniAltitudeSlider = null;
  _comparisonGroup = null;
  get code() {
    return SelectorCodes.FURNI_WITH_ALTITUDE;
  }
  get inputMode() {
    return DefaultSelectorType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._furniAltitudeSlider = presetManager.createSliderSection(
      "wiredfurni.params.setaltitude",
      "altitude",
      new SliderValueHundredth(),
      0,
      8e3,
      1,
    );
    this._furniAltitudeSlider.value = 0;
    this._comparisonGroup = presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("comparison.0")),
      new RadioButtonParam(1, this.l("comparison.1")),
      new RadioButtonParam(2, this.l("comparison.2")),
    ]);
    wiredUIBuilder.addElements(
      presetManager.createSection(this.l("comparison_selection"), this._comparisonGroup),
      this._furniAltitudeSlider,
    );
  }
  onEditStart(triggerable) {
    this._furniAltitudeSlider.value = triggerable.intParams[0];
    this._comparisonGroup.selected = triggerable.intParams[1];
  }
  readIntParamsFromForm() {
    return [this._furniAltitudeSlider.value, this._comparisonGroup.selected];
  }
};
