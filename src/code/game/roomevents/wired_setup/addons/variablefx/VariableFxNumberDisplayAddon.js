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
  readIntParams(e, t) {
    super.readIntParams(e, t);
    t.iconAlignment = e[21] | 0;
  }
  writeIntParams(e, t) {
    super.writeIntParams(e, t);
    e[21] = t.iconAlignment;
  }
  readStringParam(e, t) {
    t.icon = e.stringParam;
  }
  writeStringParam(e) {
    return e.icon;
  }
};
