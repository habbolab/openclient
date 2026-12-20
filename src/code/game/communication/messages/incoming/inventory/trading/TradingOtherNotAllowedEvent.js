var TradingOtherNotAllowedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingOtherNotAllowedEvent");
  }
  constructor(callback, t = TradingOtherNotAllowedParser) {
    super(callback, t);
  }
  getParser() {
    return this._parser;
  }
};
