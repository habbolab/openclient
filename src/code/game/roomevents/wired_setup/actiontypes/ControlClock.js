var ControlClock = class extends DefaultActionType {
  static {
    __name(this, "ControlClock");
  }
  _clockControlGroup = null;
  get code() {
    return ActionTypeCodes.CONTROL_CLOCK;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._clockControlGroup = presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("clock_control.0")),
      new RadioButtonParam(1, this.l("clock_control.1")),
      new RadioButtonParam(2, this.l("clock_control.2")),
      new RadioButtonParam(3, this.l("clock_control.3")),
      new RadioButtonParam(4, this.l("clock_control.4")),
    ]);
    this._clockControlGroup.selected = 0;
    wiredUIBuilder.addElements(presetManager.createSection(this.l("clock_control"), this._clockControlGroup));
  }
  onEditStart(triggerable) {
    this._clockControlGroup.selected = triggerable.intParams[0] ?? 0;
  }
  readIntParamsFromForm() {
    return [this._clockControlGroup.selected];
  }
};
