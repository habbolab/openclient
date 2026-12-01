var TradingNoSuchItemEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingNoSuchItemEvent");
  }
  constructor(e, t = TradingNoSuchItemParser) {
    super(e, t);
  }
  getParser() {
    return this._parser;
  }
};
