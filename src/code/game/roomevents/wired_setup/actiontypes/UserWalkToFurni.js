var UserWalkToFurni = class extends DefaultActionType {
  static {
    __name(this, "UserWalkToFurni");
  }
  get code() {
    return ActionTypeCodes._r7043a92c8ce65a;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    wiredUIBuilder.addElements(
      presetManager.createUsageInfoSection("${wiredfurni.params.user_walk_to_furni.usage_info}"),
    );
  }
  furniSelectionTitle(selectionIndex) {
    return "wiredfurni.params.sources.furni.title.mv.1";
  }
  userSelectionTitle(selectionIndex) {
    return "wiredfurni.params.sources.furni.title.mv_user2";
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
