var ToggleFurniState = class extends DefaultActionType {
  static {
    __name(this, "ToggleFurniState");
  }
  toggleMode = null;
  get code() {
    return ActionTypeCodes.TOGGLE_FURNI_STATE;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    let a = [
      new RadioButtonParam(0, this.loc("wiredfurni.params.toggletype.0")),
      new RadioButtonParam(1, this.loc("wiredfurni.params.toggletype.1")),
    ];
    let s = e.createRadioGroup(a);
    let o = e.createSection(this.loc("wiredfurni.params.toggletype_selection"), s);
    r.addElements(o);
    this.toggleMode = s;
  }
  onEditStart(e) {
    this.toggleMode.selected = e.intParams[0] ?? 0;
  }
  readIntParamsFromForm() {
    return [this.toggleMode.selected];
  }
};
