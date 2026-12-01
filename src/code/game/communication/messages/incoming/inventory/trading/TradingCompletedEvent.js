var TradingCompletedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingCompletedEvent");
  }
  constructor(e, t = TradingCompletedParser) {
    super(e, t);
  }
  getParser() {
    return this._parser;
  }
};
