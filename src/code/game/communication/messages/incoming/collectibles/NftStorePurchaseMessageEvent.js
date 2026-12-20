var NftStorePurchaseMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftStorePurchaseMessageEvent");
  }
  constructor(callback) {
    super(callback, NftStorePurchaseMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
