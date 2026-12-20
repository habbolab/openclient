var KickFromRoom = class extends DefaultActionType {
  static {
    __name(this, "KickFromRoom");
  }
  _messageTextInput = null;
  get code() {
    return ActionTypeCodes.KICK_FROM_ROOM;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  readStringParamFromForm() {
    return this._messageTextInput.text;
  }
  onEditStart(triggerable) {
    this._messageTextInput.text = triggerable.stringParam;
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
    wiredUIBuilder.addElements(section);
  }
};
