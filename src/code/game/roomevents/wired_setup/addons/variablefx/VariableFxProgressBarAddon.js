var VariableFxProgressBarAddon = class extends AbstractVariableFxAddon {
  static {
    __name(this, "VariableFxProgressBarAddon");
  }
  get code() {
    return AddonCodes.VARIABLE_FX_PROGRESS_BAR;
  }
  get categoryId() {
    return VariableFxIdResolver.CATEGORY_PROGRESS_BAR_ID;
  }
};
