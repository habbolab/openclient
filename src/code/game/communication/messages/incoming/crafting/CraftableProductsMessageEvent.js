var CraftableProductsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CraftableProductsMessageEvent");
  }
  constructor(callback) {
    super(callback, CraftableProductsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
