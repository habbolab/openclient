var TradingCloseEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingCloseEvent");
  }
  constructor(callback, parserClass = TradingCloseParser) {
    super(callback, parserClass);
  }
  get userID() {
    return this.getParser().userID;
  }
  getParser() {
    return this._parser;
  }
};
