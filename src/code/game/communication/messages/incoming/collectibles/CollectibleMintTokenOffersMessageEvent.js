var CollectibleMintTokenOffersMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CollectibleMintTokenOffersMessageEvent");
  }
  constructor(callback) {
    super(callback, CollectibleMintTokenOffersMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
