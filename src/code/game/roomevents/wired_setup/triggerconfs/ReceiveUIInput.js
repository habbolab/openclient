var ReceiveUIInput = class extends DefaultTriggerConf {
  static {
    __name(this, "ReceiveUIInput");
  }
  _displayNameInputs;
  get code() {
    return TriggerConfCodes._r81d19b802b7825;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  get allowScrolling() {
    return true;
  }
  get widthModifier() {
    return 1.2;
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  furniSelectionTitle(e) {
    return "wiredfurni.params.sources.furni.title.wired_ui";
  }
  buildInputs(e, t, r) {
    this._displayNameInputs = e._r2055b99fa9908c();
    r.addElements(e.createSection("${wired.ui.input.title}", this._displayNameInputs));
  }
  onEditStart(event) {
    this._displayNameInputs.initialize(event);
  }
  onEditEnd() {
    this._displayNameInputs.close();
  }
  readStringParamFromForm() {
    return this._displayNameInputs.stringParam;
  }
  validate() {
    return this._displayNameInputs.validationError;
  }
};
