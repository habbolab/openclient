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
  onEditStart(e) {
    this._messageTextInput.text = e.stringParam;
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
    r.addElements(a);
  }
};
