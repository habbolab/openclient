var NftBonusItemClaimResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftBonusItemClaimResultMessageEvent");
  }
  constructor(callback) {
    super(callback, NftBonusItemClaimResultMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
