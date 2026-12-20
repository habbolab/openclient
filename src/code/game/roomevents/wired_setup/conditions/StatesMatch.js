var StatesMatch = class extends DefaultConditionType {
  static {
    __name(this, "StatesMatch");
  }
  _stateOptions = null;
  get code() {
    return ConditionCodes.STATES_MATCH;
  }
  get negativeCode() {
    return ConditionCodes.NOT_STATES_MATCH;
  }
  get hasStateSnapshot() {
    return true;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._stateOptions = presetManager.createCheckboxGroup([
      new CheckboxOptionParam(this.l("condition.state")),
      new CheckboxOptionParam(this.l("condition.direction")),
      new CheckboxOptionParam(this.l("condition.position")),
      new CheckboxOptionParam(this.l("condition.altitude")),
    ]);
    wiredUIBuilder.addElements(presetManager.createSection(this.l("conditions"), this._stateOptions));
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
