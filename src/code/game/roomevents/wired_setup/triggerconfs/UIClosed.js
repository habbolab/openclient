var UIClosed = class extends DefaultTriggerConf {
  static {
    __name(this, "UIClosed");
  }
  get code() {
    return TriggerConfCodes.UI_CLOSED;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  furniSelectionTitle(index) {
    return "wiredfurni.params.sources.furni.title.wired_ui";
  }
  advancedAlwaysVisible() {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
