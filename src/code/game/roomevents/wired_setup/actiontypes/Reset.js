var Reset = class extends DefaultActionType {
  static {
    __name(this, "Reset");
  }
  get code() {
    return ActionTypeCodes.RESET;
  }
  get widthModifier() {
    return 1.06;
  }
};
