var EchoVariable = class EchoVariable extends NewDefaultVariableType {
  static {
    __name(this, "EchoVariable");
  }
  _variableName = null;
  _chooseVariableSection = null;
  _latestSelectedVariable = null;
  get code() {
    return VariableCodes.ECHO_VARIABLE;
  }
  get inputMode() {
    return NewDefaultVariableType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._variableName = presetManager.createVariableNameSection();
    this._chooseVariableSection = presetManager.createChooseVariableSection(
      -1,
      [
        WiredInputSourcePicker.FURNI_SOURCE,
        WiredInputSourcePicker.USER_SOURCE,
        VariableExtraSourceTypes.GLOBAL_SOURCE,
        VariableExtraSourceTypes.CONTEXT_SOURCE,
      ],
      EchoVariable.variableSelectionFilter,
      this.onVariableSelected,
    );
    wiredUIBuilder.addElements(this._variableName, this._chooseVariableSection);
  }
  static variableSelectionFilter(wiredVariable) {
    return !wiredVariable.requiresExecutionContext;
  }
  readStringParamFromForm() {
    return this._variableName.variableName;
  }
  readVariableIdsFromForm() {
    return [this._chooseVariableSection.finalizeSelection];
  }
  onEditStart(triggerable) {
    let variableId = triggerable.variableIds[0];
    let variableTarget = WiredInputSourcePicker.USER_SOURCE;
    let variableById = RoomEventsUtil.findVariableById(
      triggerable.wiredContext.roomVariablesList.variables ?? [],
      variableId,
    );
    if (variableById != null) {
      variableTarget = variableById.variableTarget;
    }
    this._chooseVariableSection.init(triggerable.wiredContext.roomVariablesList, variableId, variableTarget);
    this._latestSelectedVariable = this._chooseVariableSection.selected;
    this.initialVariableName = triggerable.stringParam;
  }
  onEditInitialized() {
    this._chooseVariableSection.onEditInitialized();
  }
  onVariableSelected = __name((latestSelectedVariable) => {
    if (
      this._variableName.variableName.length === 0 ||
      (this._latestSelectedVariable != null &&
        this.defaultEchoVarName(this._latestSelectedVariable) === this._variableName.variableName)
    ) {
      this._variableName.variableName =
        latestSelectedVariable == null ? "" : this.defaultEchoVarName(latestSelectedVariable);
    }
    this._latestSelectedVariable = latestSelectedVariable;
  }, "onVariableSelected");
  defaultEchoVarName(wiredVariable) {
    return RoomEventsUtil.flatVariableName(wiredVariable);
  }
  get variableNameSection() {
    return this._variableName;
  }
  variableType() {
    return this._chooseVariableSection.target;
  }
};
