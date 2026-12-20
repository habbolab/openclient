var CinematicSpeechCompletionPreset = class extends WiredUIPreset {
  static {
    __name(this, "CinematicSpeechCompletionPreset");
  }
  _content;
  _variable;
  _operationDropdown;
  _r16b76f2246ad53;
  _r090ab6fe661829;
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
        () => this._rb5e838e0927ee1(),
        this.l("variables.operation.advanced"),
        100,
      ),
    );
    this._r16b76f2246ad53 = presetManager.createValueOrVariableSection(
      2,
      targets,
      this.l("variables.reference_value"),
      -2147483648,
      2147483647,
      false,
      0,
    );
    this._r090ab6fe661829 = presetManager.createCheckboxGroup(
      ["next", "timeout", "replaced", "wired", "speaker_left"].map(
        (key, index) => new CheckboxOptionParam(this.l(`cinematic.speech.completion.${key}`), index),
      ),
    );
    this._content = presetManager.createSimpleListView(true, [
      presetManager.createText(this.l("cinematic.speech.completion.info"), textParam),
      this._variable,
      presetManager.createSimpleListView(false, [this._operationDropdown, this._r16b76f2246ad53], true),
      presetManager.createText(
        this.l("cinematic.speech.completion.when"),
        new TextParam(TextParam.MODE_MULTILINE, true),
      ),
      this._r090ab6fe661829,
    ]);
  }
  init(event) {
    this._variable.init(event.wiredContext.roomVariablesList, event.variableIds[0], WiredInputSourcePicker.USER_SOURCE);
    this._r16b76f2246ad53.init(
      event.wiredContext.roomVariablesList,
      event.variableIds[1],
      event.getInt(9),
      event.getInt(7),
      event.getInt(8),
    );
    this._operationDropdown.selectedId = event.getInt(6);
    this._r090ab6fe661829.mask = event.getInt(11);
    this._rb5e838e0927ee1();
  }
  onEditInitialized() {
    this._r16b76f2246ad53.onEditInitialized();
  }
  hideDetachedWindows() {
    this._variable.hideDetachedWindows();
    this._r16b76f2246ad53.hideDetachedWindows();
  }
  _rb5e838e0927ee1() {
    this._r16b76f2246ad53.disabled = !ChangeVariable._rcb04905972033c(this._operationDropdown.selectedId);
    this._r16b76f2246ad53.hideDetachedWindows();
    this._r16b76f2246ad53.refreshClaimedSourceVisibility();
  }
  get operand() {
    return this._r16b76f2246ad53;
  }
  get intParams() {
    return [
      this._operationDropdown.selectedId,
      ChangeVariable._rcb04905972033c(this._operationDropdown.selectedId) ? this._r16b76f2246ad53.option : 0,
      this._r16b76f2246ad53.numberValue,
      this._r16b76f2246ad53.target,
    ];
  }
  get variableIds() {
    return [this._variable.finalizeSelection, this._r16b76f2246ad53.finalizeSelection];
  }
  get _r1f1295eb5c828f() {
    return this._r090ab6fe661829.mask;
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
