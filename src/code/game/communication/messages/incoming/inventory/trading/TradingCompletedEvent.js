var TradingCompletedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingCompletedEvent");
  }
  constructor(callback, parserClass = TradingCompletedParser) {
    super(callback, parserClass);
  }
  getParser() {
    return this._parser;
  }
};
