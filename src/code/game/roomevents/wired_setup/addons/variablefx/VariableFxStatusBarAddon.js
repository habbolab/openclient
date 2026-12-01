var VariableFxStatusBarAddon = class extends AbstractVariableFxAddon {
  static {
    __name(this, "VariableFxStatusBarAddon");
  }
  get code() {
    return AddonCodes.VARIABLE_FX_STATUS_BAR;
  }
  get categoryId() {
    return VariableFxIdResolver.CATEGORY_STATUS_BAR_ID;
  }
};
