var FurnitureAliasesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FurnitureAliasesMessageEvent");
  }
  constructor(callback) {
    super(callback, FurnitureAliasesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
