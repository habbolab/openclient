var NftClaimsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NftClaimsMessageEvent");
  }
  constructor(callback) {
    super(callback, NftClaimsMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
