var _ia455be072c2ae7 = class extends DefaultActionType {
  static {
    __name(this, "_ia455be072c2ae7");
  }
  _petName;
  get code() {
    return ActionTypeCodes._r8b2995d7064526;
  }
  readStringParamFromForm() {
    return this._petName.text;
  }
  onEditStart(e) {
    this._petName.text = e.stringParam;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._petName = e.createTextInput(
      new TextInputParam("", 32, null, -1, null, true, this.loc("wiredfurni.tooltip.pet.name")),
    );
    r.addElements(e.createSection(this.l("pet.name"), this._petName));
  }
  userSelectionTitle(e) {
    return "wiredfurni.params.sources.users.title.pets";
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
