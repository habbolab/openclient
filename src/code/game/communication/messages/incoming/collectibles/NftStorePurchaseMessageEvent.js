var NftStorePurchaseMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftStorePurchaseMessageEvent");
  }
  constructor(e) {
    super(e, NftStorePurchaseMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
