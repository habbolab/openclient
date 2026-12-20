var TradingOtherNotAllowedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingOtherNotAllowedEvent");
  }
  constructor(callback, parserClass = TradingOtherNotAllowedParser) {
    super(callback, parserClass);
  }
  getParser() {
    return this._parser;
  }
};
