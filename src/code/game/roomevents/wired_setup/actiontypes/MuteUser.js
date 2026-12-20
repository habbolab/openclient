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
  onEditStart(triggerable) {
    this._messageTextInput.text = triggerable.stringParam;
    this._slider.value = triggerable.intParams[0] ?? 1;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  validate() {
    if (this._messageTextInput.text.length > 100) {
      let localizationKey = "wiredfurni.chatmsgtoolong";
      return this.roomEvents.localization.getLocalization(localizationKey, localizationKey);
    }
    return null;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._messageTextInput = presetManager.createTextInput(new TextInputParam("", 100));
    let section = presetManager.createSection("${wiredfurni.params.message}", this._messageTextInput);
    this._slider = presetManager.createSliderSection(
      "wiredfurni.params.length.minutes",
      "minutes",
      SliderSection.CONVERTER_ECHO,
      0,
      10,
      1,
    );
    this._slider.value = 1;
    wiredUIBuilder.addElements(section, this._slider);
  }
};
