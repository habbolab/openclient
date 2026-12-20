var TradingConfirmationEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingConfirmationEvent");
  }
  constructor(callback, parserClass = TradingConfirmationParser) {
    super(callback, parserClass);
  }
  getParser() {
    return this._parser;
  }
};
