var TradingNotOpenEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingNotOpenEvent");
  }
  constructor(callback, t = TradingNotOpenParser) {
    super(callback, t);
  }
  getParser() {
    return this._parser;
  }
};
