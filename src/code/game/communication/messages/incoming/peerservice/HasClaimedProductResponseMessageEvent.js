var HasClaimedProductResponseMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HasClaimedProductResponseMessageEvent");
  }
  constructor(callback) {
    super(callback, HasClaimedProductResponseParser);
  }
  getParser() {
    return this._parser;
  }
};
