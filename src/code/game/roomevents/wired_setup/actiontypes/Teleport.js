var Teleport = class extends DefaultActionType {
  static {
    __name(this, "Teleport");
  }
  _teleportOptions = null;
  get code() {
    return ActionTypeCodes.TELEPORT;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._teleportOptions = e.createCheckboxGroup([
      new CheckboxOptionParam(this.loc("wiredfurni.params.teleport.options.0")),
    ]);
    r.addElements(e.createSection(this.loc("wiredfurni.params.teleport.options"), this._teleportOptions));
  }
  onEditStart(e) {
    this._teleportOptions.get(0).selected = e.getBoolean(0);
  }
  readIntParamsFromForm() {
    return [this._teleportOptions.get(0).selected ? 1 : 0];
  }
};
