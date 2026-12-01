var CraftingRecipesAvailableMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CraftingRecipesAvailableMessageEvent");
  }
  constructor(e) {
    super(e, CraftingRecipesAvailableMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
