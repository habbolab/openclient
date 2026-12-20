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
  readIntParams(e, variableFxEditorState) {
    super.readIntParams(e, variableFxEditorState);
    variableFxEditorState.iconAlignment = e[21] | 0;
  }
  writeIntParams(e, variableFxEditorState) {
    super.writeIntParams(e, variableFxEditorState);
    e[21] = variableFxEditorState.iconAlignment;
  }
  readStringParam(triggerable, variableFxEditorState) {
    variableFxEditorState.icon = triggerable.stringParam;
  }
  writeStringParam(variableFxEditorState) {
    return variableFxEditorState.icon;
  }
};
