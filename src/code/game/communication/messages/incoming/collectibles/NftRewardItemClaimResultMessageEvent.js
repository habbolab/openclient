var NftRewardItemClaimResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftRewardItemClaimResultMessageEvent");
  }
  constructor(callback) {
    super(callback, NftRewardItemClaimResultMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
