var NftRewardItemClaimResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftRewardItemClaimResultMessageEvent");
  }
  constructor(e) {
    super(e, NftRewardItemClaimResultMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
