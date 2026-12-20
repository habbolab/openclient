var TradingNotOpenEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingNotOpenEvent");
  }
  constructor(callback, parserClass = TradingNotOpenParser) {
    super(callback, parserClass);
  }
  getParser() {
    return this._parser;
  }
};
