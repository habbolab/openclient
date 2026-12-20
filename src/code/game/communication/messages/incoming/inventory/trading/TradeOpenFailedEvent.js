var TradeOpenFailedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradeOpenFailedEvent");
  }
  constructor(callback, t = TradeOpenFailedParser) {
    super(callback, t);
  }
  getParser() {
    return this._parser;
  }
};
