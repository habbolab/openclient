var CraftingRecipesAvailableMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CraftingRecipesAvailableMessageEvent");
  }
  constructor(callback) {
    super(callback, CraftingRecipesAvailableMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
