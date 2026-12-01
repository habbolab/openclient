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
  buildInputs(e, t, r) {
    this._stateOptions = e.createCheckboxGroup([
      new CheckboxOptionParam(this.l("condition.state")),
      new CheckboxOptionParam(this.l("condition.direction")),
      new CheckboxOptionParam(this.l("condition.position")),
      new CheckboxOptionParam(this.l("condition.altitude")),
    ]);
    r.addElements(e.createSection(this.l("conditions"), this._stateOptions));
  }
  onEditStart(e) {
    for (let t = 0; t < 4; t += 1) this._stateOptions.get(t).selected = e.getBoolean(t);
  }
  readIntParamsFromForm() {
    let e = [];
    for (let t = 0; t < 4; t += 1) e.push(this._stateOptions.get(t).selected ? 1 : 0);
    return e;
  }
};
