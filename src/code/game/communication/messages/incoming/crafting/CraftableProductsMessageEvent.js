var CraftableProductsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CraftableProductsMessageEvent");
  }
  constructor(e) {
    super(e, CraftableProductsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
