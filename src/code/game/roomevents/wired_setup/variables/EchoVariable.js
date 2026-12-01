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
  buildInputs(e, t, r) {
    this._variableName = e.createVariableNameSection();
    this._chooseVariableSection = e.createChooseVariableSection(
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
    r.addElements(this._variableName, this._chooseVariableSection);
  }
  static variableSelectionFilter(e) {
    return !e.requiresExecutionContext;
  }
  readStringParamFromForm() {
    return this._variableName.variableName;
  }
  readVariableIdsFromForm() {
    return [this._chooseVariableSection.finalizeSelection];
  }
  onEditStart(e) {
    let t = e.variableIds[0];
    let r = WiredInputSourcePicker.USER_SOURCE;
    let a = RoomEventsUtil.findVariableById(e.wiredContext.roomVariablesList.variables ?? [], t);
    if (a != null) {
      r = a.variableTarget;
    }
    this._chooseVariableSection.init(e.wiredContext.roomVariablesList, t, r);
    this._latestSelectedVariable = this._chooseVariableSection.selected;
    this.initialVariableName = e.stringParam;
  }
  onEditInitialized() {
    this._chooseVariableSection.onEditInitialized();
  }
  onVariableSelected = __name((e) => {
    if (
      this._variableName.variableName.length === 0 ||
      (this._latestSelectedVariable != null &&
        this.defaultEchoVarName(this._latestSelectedVariable) === this._variableName.variableName)
    ) {
      this._variableName.variableName = e == null ? "" : this.defaultEchoVarName(e);
    }
    this._latestSelectedVariable = e;
  }, "onVariableSelected");
  defaultEchoVarName(e) {
    return RoomEventsUtil.flatVariableName(e);
  }
  get variableNameSection() {
    return this._variableName;
  }
  variableType() {
    return this._chooseVariableSection.target;
  }
};
