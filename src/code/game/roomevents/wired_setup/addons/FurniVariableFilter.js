var FurniVariableFilter = class extends VariableFilter {
  static {
    __name(this, "FurniVariableFilter");
  }
  get variableType() {
    return WiredVariableTarget.FURNI;
  }
  get code() {
    return AddonCodes.FURNI_VARIABLE_FILTER;
  }
};
