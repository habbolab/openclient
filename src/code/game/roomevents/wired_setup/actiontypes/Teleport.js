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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._teleportOptions = presetManager.createCheckboxGroup([
      new CheckboxOptionParam(this.loc("wiredfurni.params.teleport.options.0")),
    ]);
    wiredUIBuilder.addElements(
      presetManager.createSection(this.loc("wiredfurni.params.teleport.options"), this._teleportOptions),
    );
  }
  onEditStart(triggerable) {
    this._teleportOptions.get(0).selected = triggerable.getBoolean(0);
  }
  readIntParamsFromForm() {
    return [this._teleportOptions.get(0).selected ? 1 : 0];
  }
};
