var TradingYouAreNotAllowedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingYouAreNotAllowedEvent");
  }
  constructor(e, t = TradingYouAreNotAllowedParser) {
    super(e, t);
  }
  getParser() {
    return this._parser;
  }
};
