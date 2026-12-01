var CollectibleMintTokenOffersMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CollectibleMintTokenOffersMessageEvent");
  }
  constructor(e) {
    super(e, CollectibleMintTokenOffersMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
