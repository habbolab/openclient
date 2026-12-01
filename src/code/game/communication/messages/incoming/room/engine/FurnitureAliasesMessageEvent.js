var FurnitureAliasesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FurnitureAliasesMessageEvent");
  }
  constructor(e) {
    super(e, FurnitureAliasesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
