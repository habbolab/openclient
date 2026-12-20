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
  readIntParams(e, variableFxEditorState) {
    super.readIntParams(e, variableFxEditorState);
    variableFxEditorState.subRendererId = e[21] | 0;
  }
  writeIntParams(e, variableFxEditorState) {
    super.writeIntParams(e, variableFxEditorState);
    e[21] = variableFxEditorState.subRendererId;
  }
};
