var MoveFurniToUser = class extends DefaultActionType {
  static {
    __name(this, "MoveFurniToUser");
  }
  get code() {
    return ActionTypeCodes.MOVE_FURNI_TO_USER;
  }
  furniSelectionTitle(selectionIndex) {
    return "wiredfurni.params.sources.furni.title.mv.0";
  }
  userSelectionTitle(selectionIndex) {
    return "wiredfurni.params.sources.furni.title.mv_user";
  }
  advancedAlwaysVisible() {
    return true;
  }
};
