var SetFurniStateTo = class extends DefaultActionType {
  static {
    __name(this, "SetFurniStateTo");
  }
  _stateOptions = null;
  get code() {
    return ActionTypeCodes.SET_FURNI_STATE_TO;
  }
  get hasStateSnapshot() {
    return true;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let stateOptionParams = [
      new CheckboxOptionParam(this.loc("wiredfurni.params.condition.state")),
      new CheckboxOptionParam(this.loc("wiredfurni.params.condition.direction")),
      new CheckboxOptionParam(this.loc("wiredfurni.params.condition.position")),
      new CheckboxOptionParam(this.loc("wiredfurni.params.condition.altitude")),
    ];
    this._stateOptions = presetManager.createCheckboxGroup(stateOptionParams);
    let section = presetManager.createSection(this.loc("wiredfurni.params.conditions"), this._stateOptions);
    wiredUIBuilder.addElements(section);
  }
  onEditStart(triggerable) {
    for (let i = 0; i < 4; i += 1) this._stateOptions.get(i).selected = triggerable.getBoolean(i);
  }
  readIntParamsFromForm() {
    let intParams = [];
    for (let i = 0; i < 4; i += 1) intParams.push(this._stateOptions.get(i).selected ? 1 : 0);
    return intParams;
  }
};
