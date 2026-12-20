var TradingNoSuchItemEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingNoSuchItemEvent");
  }
  constructor(callback, parserClass = TradingNoSuchItemParser) {
    super(callback, parserClass);
  }
  getParser() {
    return this._parser;
  }
};
