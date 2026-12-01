var CraftingResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CraftingResultMessageEvent");
  }
  constructor(e) {
    super(e, CraftingResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
