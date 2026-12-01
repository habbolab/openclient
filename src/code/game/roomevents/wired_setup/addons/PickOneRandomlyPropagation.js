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
  onEditStart(e) {
    this._skipActionsSlider.value = e.intParams[0] ?? 0;
    this._pickAmountSlider.value = e.intParams[1] ?? 0;
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._skipActionsSlider = e.createSliderSection(
      "wiredfurni.params.skipactions",
      "skips",
      SliderSection.CONVERTER_ECHO,
      0,
      100,
      1,
      false,
    );
    this._pickAmountSlider = e.createSliderSection(
      "wiredfurni.params.pickamount",
      "picks",
      SliderSection.CONVERTER_ECHO,
      1,
      100,
      1,
      false,
    );
    r.addElements(this._pickAmountSlider, this._skipActionsSlider);
  }
};
