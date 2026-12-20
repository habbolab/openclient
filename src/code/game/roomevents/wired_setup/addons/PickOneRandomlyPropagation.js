var PickOneRandomlyPropagation = class extends DefaultAddonType {
  static {
    __name(this, "PickOneRandomlyPropagation");
  }
  _pickAmountSlider = null;
  _skipActionsSlider = null;
  get code() {
    return AddonCodes.PICK_ONE_RANDOMLY_PROPAGATION;
  }
  readIntParamsFromForm() {
    return [this._skipActionsSlider.value, this._pickAmountSlider.value];
  }
  onEditStart(triggerable) {
    this._skipActionsSlider.value = triggerable.intParams[0] ?? 0;
    this._pickAmountSlider.value = triggerable.intParams[1] ?? 0;
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._skipActionsSlider = presetManager.createSliderSection(
      "wiredfurni.params.skipactions",
      "skips",
      SliderSection.CONVERTER_ECHO,
      0,
      100,
      1,
      false,
    );
    this._pickAmountSlider = presetManager.createSliderSection(
      "wiredfurni.params.pickamount",
      "picks",
      SliderSection.CONVERTER_ECHO,
      1,
      100,
      1,
      false,
    );
    wiredUIBuilder.addElements(this._pickAmountSlider, this._skipActionsSlider);
  }
};
