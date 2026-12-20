var VariableFxLevellingProgressAddon = class extends AbstractVariableFxAddon {
  static {
    __name(this, "VariableFxLevellingProgressAddon");
  }
  get code() {
    return AddonCodes.VARIABLE_FX_LEVELLING_PROGRESS;
  }
  get categoryId() {
    return VariableFxIdResolver.CATEGORY_LEVELLING_PROGRESS_ID;
  }
  createTopInfoPreset(presetManager) {
    return presetManager.createUsageInfoSection("${wiredfurni.params.variablefx.levelling_progress.info}");
  }
  readIntParams(intParams, variableFxEditorState) {
    super.readIntParams(intParams, variableFxEditorState);
    variableFxEditorState.subRendererId = intParams[21] | 0;
  }
  writeIntParams(intParams, variableFxEditorState) {
    super.writeIntParams(intParams, variableFxEditorState);
    intParams[21] = variableFxEditorState.subRendererId;
  }
};
