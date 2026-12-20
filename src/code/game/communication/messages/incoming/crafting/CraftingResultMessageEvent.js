var CraftingResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CraftingResultMessageEvent");
  }
  constructor(callback) {
    super(callback, CraftingResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
