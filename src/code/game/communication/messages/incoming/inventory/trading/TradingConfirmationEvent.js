var TradingConfirmationEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingConfirmationEvent");
  }
  constructor(callback, t = TradingConfirmationParser) {
    super(callback, t);
  }
  getParser() {
    return this._parser;
  }
};
