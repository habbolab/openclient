var CollectibleMintTokenCountMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CollectibleMintTokenCountMessageEvent");
  }
  constructor(callback) {
    super(callback, CollectibleMintTokenCountMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
