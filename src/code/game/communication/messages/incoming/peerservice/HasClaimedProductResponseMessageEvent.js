var HasClaimedProductResponseMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HasClaimedProductResponseMessageEvent");
  }
  constructor(e) {
    super(e, HasClaimedProductResponseParser);
  }
  getParser() {
    return this._parser;
  }
};
