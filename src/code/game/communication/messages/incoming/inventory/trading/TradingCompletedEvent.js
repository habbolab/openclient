var TradingCompletedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingCompletedEvent");
  }
  constructor(callback, t = TradingCompletedParser) {
    super(callback, t);
  }
  getParser() {
    return this._parser;
  }
};
