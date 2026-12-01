var NftClaimsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftClaimsMessageEvent");
  }
  constructor(e) {
    super(e, NftClaimsMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
