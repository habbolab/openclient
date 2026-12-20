var CollectibleMintingEnabledMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CollectibleMintingEnabledMessageEvent");
  }
  constructor(callback) {
    super(callback, CollectibleMintingEnabledMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
