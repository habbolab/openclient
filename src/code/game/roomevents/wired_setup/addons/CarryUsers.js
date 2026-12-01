var CarryUsers = class extends DefaultAddonType {
  static {
    __name(this, "CarryUsers");
  }
  carryUsersMode = null;
  get code() {
    return AddonCodes.CARRY_USERS;
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    let a = [
      new RadioButtonParam(0, this.loc("wiredfurni.params.carry_mode.0")),
      new RadioButtonParam(1, this.loc("wiredfurni.params.carry_mode.1")),
    ];
    let s = e.createRadioGroup(a);
    let o = e.createSection(this.loc("wiredfurni.params.carry_mode"), s);
    r.addElements(o);
    this.carryUsersMode = s;
  }
  readIntParamsFromForm() {
    return [this.carryUsersMode.selected];
  }
  onEditStart(e) {
    this.carryUsersMode.selected = e.intParams[0] ?? 0;
  }
  userSelectionTitle(e) {
    return "wiredfurni.params.sources.users.title.carry";
  }
  advancedAlwaysVisible() {
    return true;
  }
};
