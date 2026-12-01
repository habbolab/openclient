var AnimationTime = class extends DefaultAddonType {
  static {
    __name(this, "AnimationTime");
  }
  _slider = null;
  get code() {
    return AddonCodes.ANIMATION_TIME;
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._slider = e.createSliderSection(
      "wiredfurni.params.setanimationtime2",
      "",
      SliderSection.CONVERTER_ECHO,
      50,
      2e3,
      50,
    );
    r.addElements(this._slider);
  }
  onEditStart(e) {
    this._slider.value = e.intParams[0] ?? 0;
  }
  readIntParamsFromForm() {
    return [this._slider.value];
  }
};
