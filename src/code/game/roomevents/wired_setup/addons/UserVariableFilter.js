var UserVariableFilter = class extends VariableFilter {
  static {
    __name(this, "UserVariableFilter");
  }
  get variableType() {
    return WiredVariableTarget.USER;
  }
  get code() {
    return AddonCodes.USER_VARIABLE_FILTER;
  }
};
