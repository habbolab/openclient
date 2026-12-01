var NftBonusItemClaimResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftBonusItemClaimResultMessageEvent");
  }
  constructor(e) {
    super(e, NftBonusItemClaimResultMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
