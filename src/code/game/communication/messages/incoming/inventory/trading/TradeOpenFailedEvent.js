var TradeOpenFailedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradeOpenFailedEvent");
  }
  constructor(e, t = TradeOpenFailedParser) {
    super(e, t);
  }
  getParser() {
    return this._parser;
  }
};
