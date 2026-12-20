var CraftingRecipeMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CraftingRecipeMessageEvent");
  }
  constructor(callback) {
    super(callback, CraftingRecipeMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
