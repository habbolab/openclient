var CinematicSpeechCompletionPreset = class extends WiredUIPreset {
  static {
    __name(this, "CinematicSpeechCompletionPreset");
  }
  _content;
  _variable;
  _operationDropdown;
  _operandSection;
  _completionOptions;
  setupPreset(targets) {
    let presetManager = this._presetManager;
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = this._presetWiredStyle.softTextColor;
    this._variable = presetManager.createVariablePicker(
      (variable) => variable.variableTarget === WiredInputSourcePicker.USER_SOURCE && variable.canWriteValue,
    );
    this._operationDropdown = presetManager.createDropdown(
      new DropdownParam(
        this.l("variables.operation.tooltip"),
        ChangeVariable.operatorOptions(this.localizations),
        () => this.onOperationChanged(),
        this.l("variables.operation.advanced"),
        100,
      ),
    );
    this._operandSection = presetManager.createValueOrVariableSection(
      2,
      targets,
      this.l("variables.reference_value"),
      -2147483648,
      2147483647,
      false,
      0,
    );
    this._completionOptions = presetManager.createCheckboxGroup(
      ["next", "timeout", "replaced", "wired", "speaker_left"].map(
        (key, index) => new CheckboxOptionParam(this.l(`cinematic.speech.completion.${key}`), index),
      ),
    );
    this._content = presetManager.createSimpleListView(true, [
      presetManager.createText(this.l("cinematic.speech.completion.info"), textParam),
      this._variable,
      presetManager.createSimpleListView(false, [this._operationDropdown, this._operandSection], true),
      presetManager.createText(
        this.l("cinematic.speech.completion.when"),
        new TextParam(TextParam.MODE_MULTILINE, true),
      ),
      this._completionOptions,
    ]);
  }
  init(event) {
    this._variable.init(event.wiredContext.roomVariablesList, event.variableIds[0], WiredInputSourcePicker.USER_SOURCE);
    this._operandSection.init(
      event.wiredContext.roomVariablesList,
      event.variableIds[1],
      event.getInt(9),
      event.getInt(7),
      event.getInt(8),
    );
    this._operationDropdown.selectedId = event.getInt(6);
    this._completionOptions.mask = event.getInt(11);
    this.onOperationChanged();
  }
  onEditInitialized() {
    this._operandSection.onEditInitialized();
  }
  hideDetachedWindows() {
    this._variable.hideDetachedWindows();
    this._operandSection.hideDetachedWindows();
  }
  onOperationChanged() {
    this._operandSection.disabled = !ChangeVariable.operationRequiresOperand(this._operationDropdown.selectedId);
    this._operandSection.hideDetachedWindows();
    this._operandSection.refreshClaimedSourceVisibility();
  }
  get operand() {
    return this._operandSection;
  }
  get intParams() {
    return [
      this._operationDropdown.selectedId,
      ChangeVariable.operationRequiresOperand(this._operationDropdown.selectedId) ? this._operandSection.option : 0,
      this._operandSection.numberValue,
      this._operandSection.target,
    ];
  }
  get variableIds() {
    return [this._variable.finalizeSelection, this._operandSection.finalizeSelection];
  }
  get completionFlags() {
    return this._completionOptions.mask;
  }
  get window() {
    return this._content.window;
  }
  get childPresets() {
    return [this._content];
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._content.resizeToWidth(width);
  }
};
