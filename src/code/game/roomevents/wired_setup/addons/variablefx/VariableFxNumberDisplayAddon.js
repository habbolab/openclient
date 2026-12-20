var VariableFxNumberDisplayAddon = class extends AbstractVariableFxAddon {
  static {
    __name(this, "VariableFxNumberDisplayAddon");
  }
  get code() {
    return AddonCodes.VARIABLE_FX_NUMBER_DISPLAY;
  }
  get categoryId() {
    return VariableFxIdResolver.CATEGORY_NUMBER_DISPLAY_ID;
  }
  readIntParams(intParams, variableFxEditorState) {
    super.readIntParams(intParams, variableFxEditorState);
    variableFxEditorState.iconAlignment = intParams[21] | 0;
  }
  writeIntParams(intParams, variableFxEditorState) {
    super.writeIntParams(intParams, variableFxEditorState);
    intParams[21] = variableFxEditorState.iconAlignment;
  }
  readStringParam(triggerable, variableFxEditorState) {
    variableFxEditorState.icon = triggerable.stringParam;
  }
  writeStringParam(variableFxEditorState) {
    return variableFxEditorState.icon;
  }
};
