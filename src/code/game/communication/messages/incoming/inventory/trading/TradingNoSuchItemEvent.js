var TradingNoSuchItemEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingNoSuchItemEvent");
  }
  constructor(callback, t = TradingNoSuchItemParser) {
    super(callback, t);
  }
  getParser() {
    return this._parser;
  }
};
