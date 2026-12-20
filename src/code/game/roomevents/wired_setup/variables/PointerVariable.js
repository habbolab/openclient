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
  getHeaderSourceTypeSelectorParam(triggerable) {
    return new SourceTypeSelectorParam(
      [WiredVariableTarget.FURNI, WiredVariableTarget.USER, WiredVariableTarget.GLOBAL, WiredVariableTarget.CONTEXT],
      this,
      triggerable.getInt(0),
    );
  }
  get headerSourceType() {
    return this._headerSourceType;
  }
  set sourceType(sourceType) {
    this._headerSourceType = sourceType | 0;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let usageInfoSection = presetManager.createUsageInfoSection("${wiredfurni.params.variables.pointer.usage_info}");
    this._variableName = presetManager.createVariableNameSection();
    this._accessorVariable = presetManager.createChooseVariableSection(
      -1,
      null,
      PointerVariable.accessorVariableFilter,
      null,
      this.l("variables.pointer.accessor"),
    );
    wiredUIBuilder.addElements(usageInfoSection, this._variableName, this._accessorVariable);
  }
  onEditStart(triggerable) {
    this._accessorVariable.init(
      triggerable.wiredContext.roomVariablesList,
      triggerable.variableIds[0],
      WiredVariableTarget.CONTEXT,
    );
    this._headerSourceType = triggerable.getInt(0);
    this.initialVariableName = triggerable.stringParam;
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
  static accessorVariableFilter(wiredVariable) {
    return (
      wiredVariable.variableType === WiredVariableType.VARIABLE_TYPE_CUSTOM &&
      wiredVariable.variableTarget === WiredVariableTarget.CONTEXT &&
      wiredVariable.hasValue &&
      !wiredVariable.requiresExecutionContext
    );
  }
};
