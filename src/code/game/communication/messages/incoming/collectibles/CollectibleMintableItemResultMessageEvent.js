var CollectibleMintableItemResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CollectibleMintableItemResultMessageEvent");
  }
  constructor(e) {
    super(e, CollectibleMintableItemResultMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
