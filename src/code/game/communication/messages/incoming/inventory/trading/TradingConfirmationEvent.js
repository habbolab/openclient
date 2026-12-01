var TradingConfirmationEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingConfirmationEvent");
  }
  constructor(e, t = TradingConfirmationParser) {
    super(e, t);
  }
  getParser() {
    return this._parser;
  }
};
