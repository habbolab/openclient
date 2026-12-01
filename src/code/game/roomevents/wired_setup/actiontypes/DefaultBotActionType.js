var DefaultBotActionType = class extends DefaultActionType {
  static {
    __name(this, "DefaultBotActionType");
  }
  userSelectionTitle(e) {
    return e === 0 ? "wiredfurni.params.sources.users.title.bots" : super.userSelectionTitle(e);
  }
};
