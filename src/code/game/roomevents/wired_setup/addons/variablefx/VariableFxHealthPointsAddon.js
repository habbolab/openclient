var VariableFxHealthPointsAddon = class extends AbstractVariableFxAddon {
  static {
    __name(this, "VariableFxHealthPointsAddon");
  }
  get code() {
    return AddonCodes.VARIABLE_FX_HEALTH_POINTS;
  }
  get categoryId() {
    return VariableFxIdResolver.CATEGORY_HEALTH_POINTS_ID;
  }
};
