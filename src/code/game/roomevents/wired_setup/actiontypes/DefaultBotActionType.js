var DefaultBotActionType = class extends DefaultActionType {
  static {
    __name(this, "DefaultBotActionType");
  }
  userSelectionTitle(selectionIndex) {
    return selectionIndex === 0
      ? "wiredfurni.params.sources.users.title.bots"
      : super.userSelectionTitle(selectionIndex);
  }
};
