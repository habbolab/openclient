var CollectibleMintableItemResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CollectibleMintableItemResultMessageEvent");
  }
  constructor(callback) {
    super(callback, CollectibleMintableItemResultMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
