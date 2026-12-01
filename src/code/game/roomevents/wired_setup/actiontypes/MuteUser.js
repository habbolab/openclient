var MuteUser = class extends DefaultActionType {
  static {
    __name(this, "MuteUser");
  }
  _messageTextInput = null;
  _slider = null;
  get code() {
    return ActionTypeCodes.MUTE_USER;
  }
  readStringParamFromForm() {
    return this._messageTextInput.text;
  }
  readIntParamsFromForm() {
    return [this._slider.value];
  }
  onEditStart(e) {
    this._messageTextInput.text = e.stringParam;
    this._slider.value = e.intParams[0] ?? 1;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  validate() {
    if (this._messageTextInput.text.length > 100) {
      let t = "wiredfurni.chatmsgtoolong";
      return this.roomEvents.localization.getLocalization(t, t);
    }
    return null;
  }
  buildInputs(e, t, r) {
    this._messageTextInput = e.createTextInput(new TextInputParam("", 100));
    let a = e.createSection("${wiredfurni.params.message}", this._messageTextInput);
    this._slider = e.createSliderSection(
      "wiredfurni.params.length.minutes",
      "minutes",
      SliderSection.CONVERTER_ECHO,
      0,
      10,
      1,
    );
    this._slider.value = 1;
    r.addElements(a, this._slider);
  }
};
