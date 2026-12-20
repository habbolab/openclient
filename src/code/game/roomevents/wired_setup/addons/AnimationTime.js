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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._slider = presetManager.createSliderSection(
      "wiredfurni.params.setanimationtime2",
      "",
      SliderSection.CONVERTER_ECHO,
      50,
      2e3,
      50,
    );
    wiredUIBuilder.addElements(this._slider);
  }
  onEditStart(triggerable) {
    this._slider.value = triggerable.intParams[0] ?? 0;
  }
  readIntParamsFromForm() {
    return [this._slider.value];
  }
};
