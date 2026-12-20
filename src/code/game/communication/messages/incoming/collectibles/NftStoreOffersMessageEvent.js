var NftStoreOffersMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftStoreOffersMessageEvent");
  }
  constructor(callback) {
    super(callback, NftStoreOffersMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
