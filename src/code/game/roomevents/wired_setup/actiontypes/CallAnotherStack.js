var CallAnotherStack = class extends DefaultActionType {
  static {
    __name(this, "CallAnotherStack");
  }
  get code() {
    return ActionTypeCodes.CALL_ANOTHER_STACK;
  }
  get negativeCode() {
    return ActionTypeCodes.NEG_CALL_ANOTHER_STACK;
  }
};
