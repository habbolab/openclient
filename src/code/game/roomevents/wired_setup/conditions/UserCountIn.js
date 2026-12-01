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
  buildInputs(e, t, r) {
    this._userCountMinSlider = e.createSliderSection(
      "wiredfurni.params.usercountmin",
      "value",
      new SliderValueInteger(),
      0,
      125,
      1,
      false,
    );
    this._userCountMaxSlider = e.createSliderSection(
      "wiredfurni.params.usercountmax",
      "value",
      new SliderValueInteger(),
      0,
      125,
      1,
      false,
    );
    r.addElements(this._userCountMinSlider, this._userCountMaxSlider);
  }
  onEditStart(e) {
    this._userCountMinSlider.value = e.intParams[0];
    this._userCountMaxSlider.value = e.intParams[1];
  }
  readIntParamsFromForm() {
    return [this._userCountMinSlider.value, this._userCountMaxSlider.value];
  }
};
