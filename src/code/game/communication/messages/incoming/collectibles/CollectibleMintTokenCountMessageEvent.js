var CollectibleMintTokenCountMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CollectibleMintTokenCountMessageEvent");
  }
  constructor(e) {
    super(e, CollectibleMintTokenCountMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
