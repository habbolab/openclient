var NftClaimResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftClaimResultMessageEvent");
  }
  constructor(callback) {
    super(callback, NftClaimResultMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
