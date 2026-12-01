var CraftingRecipeMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CraftingRecipeMessageEvent");
  }
  constructor(e) {
    super(e, CraftingRecipeMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
