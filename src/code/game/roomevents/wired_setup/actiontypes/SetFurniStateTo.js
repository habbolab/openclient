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
  buildInputs(e, t, r) {
    let a = [
      new CheckboxOptionParam(this.loc("wiredfurni.params.condition.state")),
      new CheckboxOptionParam(this.loc("wiredfurni.params.condition.direction")),
      new CheckboxOptionParam(this.loc("wiredfurni.params.condition.position")),
      new CheckboxOptionParam(this.loc("wiredfurni.params.condition.altitude")),
    ];
    this._stateOptions = e.createCheckboxGroup(a);
    let s = e.createSection(this.loc("wiredfurni.params.conditions"), this._stateOptions);
    r.addElements(s);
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
