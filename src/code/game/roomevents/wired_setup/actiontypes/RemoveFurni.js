var RemoveFurni = class extends DefaultActionType {
  static {
    __name(this, "RemoveFurni");
  }
  get code() {
    return ActionTypeCodes.REMOVE_FURNI;
  }
  advancedAlwaysVisible() {
    return true;
  }
};
