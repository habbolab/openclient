var TradeOpenFailedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradeOpenFailedEvent");
  }
  constructor(callback, parserClass = TradeOpenFailedParser) {
    super(callback, parserClass);
  }
  getParser() {
    return this._parser;
  }
};
