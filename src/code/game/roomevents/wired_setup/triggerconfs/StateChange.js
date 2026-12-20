var StateChange = class extends DefaultTriggerConf {
  static {
    __name(this, "StateChange");
  }
  _modeGroup = null;
  get code() {
    return TriggerConfCodes.STATE_CHANGE;
  }
  readIntParamsFromForm() {
    return [this._modeGroup.selected];
  }
  get hasStateSnapshot() {
    return true;
  }
  get inputMode() {
    return DefaultTriggerConf.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._modeGroup = presetManager.createRadioGroup([
      new RadioButtonParam(1, this.l("state_trigger.1")),
      new RadioButtonParam(0, this.l("state_trigger.0")),
    ]);
    let section = presetManager.createSection(this.l("select_options"), this._modeGroup);
    wiredUIBuilder.addElements(section);
  }
  onEditStart(triggerable) {
    this._modeGroup.selected = triggerable.intParams[0];
  }
};
