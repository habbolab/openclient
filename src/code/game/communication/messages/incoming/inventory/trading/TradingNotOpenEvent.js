var TradingNotOpenEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingNotOpenEvent");
  }
  constructor(e, t = TradingNotOpenParser) {
    super(e, t);
  }
  getParser() {
    return this._parser;
  }
};
