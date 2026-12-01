var UnfreezeUser = class extends DefaultActionType {
  static {
    __name(this, "UnfreezeUser");
  }
  get code() {
    return ActionTypeCodes.UNFREEZE_USER;
  }
};
