var TradingAcceptEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingAcceptEvent");
  }
  constructor(callback, parserClass = TradingAcceptParser) {
    super(callback, parserClass);
  }
  get userID() {
    return this.getParser().userID;
  }
  get userAccepts() {
    return this.getParser().userAccepts;
  }
  getParser() {
    return this._parser;
  }
};
