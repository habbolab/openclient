var WriteToLogs = class extends DefaultActionType {
  static {
    __name(this, "WriteToLogs");
  }
  _section1 = null;
  _logLevelDropdown = null;
  _section2 = null;
  _logMessageInput = null;
  get code() {
    return ActionTypeCodes.WRITE_TO_LOGS;
  }
  get negativeCode() {
    return ActionTypeCodes.NEG_WRITE_TO_LOGS;
  }
  readIntParamsFromForm() {
    return [this._logLevelDropdown.selectedId];
  }
  readStringParamFromForm() {
    return this._logMessageInput.text;
  }
  onEditStart(triggerable) {
    this._logLevelDropdown.selectedId = triggerable.getInt(0);
    this._logMessageInput.text = triggerable.stringParam;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let logLevelOptions = [];
    logLevelOptions.push(new ExpandableDropdownOption(0, "${wiredfurni.params.write_to_logs.log_level.0}"));
    logLevelOptions.push(new ExpandableDropdownOption(1, "${wiredfurni.params.write_to_logs.log_level.1}"));
    logLevelOptions.push(new ExpandableDropdownOption(2, "${wiredfurni.params.write_to_logs.log_level.2}"));
    logLevelOptions.push(new ExpandableDropdownOption(3, "${wiredfurni.params.write_to_logs.log_level.3}"));
    this._logLevelDropdown = presetManager.createDropdown(
      new DropdownParam("${wiredfurni.params.write_to_logs.log_level.title}", logLevelOptions),
    );
    this._section1 = presetManager.createSection(
      "${wiredfurni.params.write_to_logs.log_level.title}",
      this._logLevelDropdown,
    );
    this._logMessageInput = presetManager.createTextInput(new TextInputParam("", 400));
    this._section2 = presetManager.createSection(
      "${wiredfurni.params.write_to_logs.log_message.title}",
      this._logMessageInput,
    );
    wiredUIBuilder.addElements(this._section1, this._section2);
  }
};
