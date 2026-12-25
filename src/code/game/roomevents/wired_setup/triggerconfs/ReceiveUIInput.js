var ReceiveUIInput = class extends DefaultTriggerConf {
  static {
    __name(this, "ReceiveUIInput");
  }
  _displayNameInputs;
  get code() {
    return TriggerConfCodes.RECEIVE_UI_INPUT;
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
  furniSelectionTitle(index) {
    return "wiredfurni.params.sources.furni.title.wired_ui";
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._displayNameInputs = presetManager.createWiredUIInputListPreset();
    wiredUIBuilder.addElements(presetManager.createSection("${wired.ui.input.title}", this._displayNameInputs));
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
