var NftClaimResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftClaimResultMessageEvent");
  }
  constructor(e) {
    super(e, NftClaimResultMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
