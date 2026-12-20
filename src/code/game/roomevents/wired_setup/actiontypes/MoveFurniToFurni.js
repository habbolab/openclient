var MoveFurniToFurni = class extends DefaultActionType {
  static {
    __name(this, "MoveFurniToFurni");
  }
  get code() {
    return ActionTypeCodes.MOVE_FURNI_TO_FURNI;
  }
  furniSelectionTitle(selectionIndex) {
    return `wiredfurni.params.sources.furni.title.mv.${selectionIndex}`;
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
