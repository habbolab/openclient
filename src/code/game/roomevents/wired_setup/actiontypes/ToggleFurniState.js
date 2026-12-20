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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let toggleOptions = [
      new RadioButtonParam(0, this.loc("wiredfurni.params.toggletype.0")),
      new RadioButtonParam(1, this.loc("wiredfurni.params.toggletype.1")),
    ];
    let radioGroup = presetManager.createRadioGroup(toggleOptions);
    let section = presetManager.createSection(this.loc("wiredfurni.params.toggletype_selection"), radioGroup);
    wiredUIBuilder.addElements(section);
    this.toggleMode = radioGroup;
  }
  onEditStart(triggerable) {
    this.toggleMode.selected = triggerable.intParams[0] ?? 0;
  }
  readIntParamsFromForm() {
    return [this.toggleMode.selected];
  }
};
