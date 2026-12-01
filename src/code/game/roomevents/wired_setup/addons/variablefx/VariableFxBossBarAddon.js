var VariableFxBossBarAddon = class extends AbstractVariableFxAddon {
  static {
    __name(this, "VariableFxBossBarAddon");
  }
  get code() {
    return AddonCodes.VARIABLE_FX_BOSS_BAR;
  }
  get categoryId() {
    return VariableFxIdResolver.CATEGORY_BOSS_BAR_ID;
  }
};
