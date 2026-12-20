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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let options = [
      new RadioButtonParam(0, this.loc("wiredfurni.params.carry_mode.0")),
      new RadioButtonParam(1, this.loc("wiredfurni.params.carry_mode.1")),
    ];
    let radioGroup = presetManager.createRadioGroup(options);
    let section = presetManager.createSection(this.loc("wiredfurni.params.carry_mode"), radioGroup);
    wiredUIBuilder.addElements(section);
    this.carryUsersMode = radioGroup;
  }
  readIntParamsFromForm() {
    return [this.carryUsersMode.selected];
  }
  onEditStart(triggerable) {
    this.carryUsersMode.selected = triggerable.intParams[0] ?? 0;
  }
  userSelectionTitle(selectionIndex) {
    return "wiredfurni.params.sources.users.title.carry";
  }
  advancedAlwaysVisible() {
    return true;
  }
};
