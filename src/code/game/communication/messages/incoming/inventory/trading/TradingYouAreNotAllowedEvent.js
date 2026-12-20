var TradingYouAreNotAllowedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingYouAreNotAllowedEvent");
  }
  constructor(callback, t = TradingYouAreNotAllowedParser) {
    super(callback, t);
  }
  getParser() {
    return this._parser;
  }
};
