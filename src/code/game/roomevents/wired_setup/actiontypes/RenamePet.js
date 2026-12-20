var RenamePet = class extends DefaultActionType {
  static {
    __name(this, "RenamePet");
  }
  _petName;
  get code() {
    return ActionTypeCodes._r8b2995d7064526;
  }
  readStringParamFromForm() {
    return this._petName.text;
  }
  onEditStart(event) {
    this._petName.text = event.stringParam;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._petName = presetManager.createTextInput(
      new TextInputParam("", 32, null, -1, null, true, this.loc("wiredfurni.tooltip.pet.name")),
    );
    wiredUIBuilder.addElements(presetManager.createSection(this.l("pet.name"), this._petName));
  }
  userSelectionTitle(index) {
    return "wiredfurni.params.sources.users.title.pets";
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
