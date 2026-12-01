var PointerVariable = class PointerVariable extends NewDefaultVariableType {
  static {
    __name(this, "PointerVariable");
  }
  _headerSourceType = WiredVariableTarget.FURNI;
  _variableName;
  _accessorVariable;
  get code() {
    return VariableCodes.POINTER_VARIABLE;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  getHeaderSourceTypeSelectorParam(e) {
    return new SourceTypeSelectorParam(
      [WiredVariableTarget.FURNI, WiredVariableTarget.USER, WiredVariableTarget.GLOBAL, WiredVariableTarget.CONTEXT],
      this,
      e.getInt(0),
    );
  }
  get headerSourceType() {
    return this._headerSourceType;
  }
  set sourceType(e) {
    this._headerSourceType = e | 0;
  }
  buildInputs(e, t, r) {
    let a = e.createUsageInfoSection("${wiredfurni.params.variables.pointer.usage_info}");
    this._variableName = e.createVariableNameSection();
    this._accessorVariable = e.createChooseVariableSection(
      -1,
      null,
      PointerVariable.accessorVariableFilter,
      null,
      this.l("variables.pointer.accessor"),
    );
    r.addElements(a, this._variableName, this._accessorVariable);
  }
  onEditStart(e) {
    this._accessorVariable.init(e.wiredContext.roomVariablesList, e.variableIds[0], WiredVariableTarget.CONTEXT);
    this._headerSourceType = e.getInt(0);
    this.initialVariableName = e.stringParam;
  }
  onEditInitialized() {
    this._accessorVariable.onEditInitialized();
  }
  readIntParamsFromForm() {
    return [this._headerSourceType];
  }
  readVariableIdsFromForm() {
    return [this._accessorVariable.finalizeSelection];
  }
  readStringParamFromForm() {
    return this._variableName.variableName;
  }
  variableType() {
    return this._headerSourceType;
  }
  get variableNameSection() {
    return this._variableName;
  }
  static accessorVariableFilter(e) {
    return (
      e.variableType === WiredVariableType.VARIABLE_TYPE_CUSTOM &&
      e.variableTarget === WiredVariableTarget.CONTEXT &&
      e.hasValue &&
      !e.requiresExecutionContext
    );
  }
};
