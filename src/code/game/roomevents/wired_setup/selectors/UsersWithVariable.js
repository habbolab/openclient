var UsersWithVariable = class extends WithVariable {
  static {
    __name(this, "UsersWithVariable");
  }
  get code() {
    return SelectorCodes.USERS_WITH_VARIABLE;
  }
  get variableSource() {
    return WiredInputSourcePicker.USER_SOURCE;
  }
};
