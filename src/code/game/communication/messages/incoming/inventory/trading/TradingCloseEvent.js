var TradingCloseEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingCloseEvent");
  }
  constructor(e, t = TradingCloseParser) {
    super(e, t);
  }
  get userID() {
    return this.getParser().userID;
  }
  getParser() {
    return this._parser;
  }
};
