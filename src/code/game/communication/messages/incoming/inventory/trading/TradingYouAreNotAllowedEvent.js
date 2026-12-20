var TradingYouAreNotAllowedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingYouAreNotAllowedEvent");
  }
  constructor(callback, parserClass = TradingYouAreNotAllowedParser) {
    super(callback, parserClass);
  }
  getParser() {
    return this._parser;
  }
};
