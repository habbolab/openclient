var UserCountIn = class extends DefaultConditionType {
  static {
    __name(this, "UserCountIn");
  }
  _userCountMinSlider = null;
  _userCountMaxSlider = null;
  get code() {
    return ConditionCodes.USER_COUNT_IN;
  }
  get negativeCode() {
    return ConditionCodes.NOT_USER_COUNT_IN;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._userCountMinSlider = presetManager.createSliderSection(
      "wiredfurni.params.usercountmin",
      "value",
      new SliderValueInteger(),
      0,
      125,
      1,
      false,
    );
    this._userCountMaxSlider = presetManager.createSliderSection(
      "wiredfurni.params.usercountmax",
      "value",
      new SliderValueInteger(),
      0,
      125,
      1,
      false,
    );
    wiredUIBuilder.addElements(this._userCountMinSlider, this._userCountMaxSlider);
  }
  onEditStart(triggerable) {
    this._userCountMinSlider.value = triggerable.intParams[0];
    this._userCountMaxSlider.value = triggerable.intParams[1];
  }
  readIntParamsFromForm() {
    return [this._userCountMinSlider.value, this._userCountMaxSlider.value];
  }
};
