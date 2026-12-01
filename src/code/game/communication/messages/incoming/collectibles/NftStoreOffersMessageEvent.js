var NftStoreOffersMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftStoreOffersMessageEvent");
  }
  constructor(e) {
    super(e, NftStoreOffersMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
