var TradingOtherNotAllowedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingOtherNotAllowedEvent");
  }
  constructor(e, t = TradingOtherNotAllowedParser) {
    super(e, t);
  }
  getParser() {
    return this._parser;
  }
};
