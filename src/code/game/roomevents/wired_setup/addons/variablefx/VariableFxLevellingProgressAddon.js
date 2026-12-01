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
  createTopInfoPreset(e) {
    return e.createUsageInfoSection("${wiredfurni.params.variablefx.levelling_progress.info}");
  }
  readIntParams(e, t) {
    super.readIntParams(e, t);
    t.subRendererId = e[21] | 0;
  }
  writeIntParams(e, t) {
    super.writeIntParams(e, t);
    e[21] = t.subRendererId;
  }
};
