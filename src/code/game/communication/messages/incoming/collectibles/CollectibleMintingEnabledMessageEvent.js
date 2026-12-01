var CollectibleMintingEnabledMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CollectibleMintingEnabledMessageEvent");
  }
  constructor(e) {
    super(e, CollectibleMintingEnabledMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
