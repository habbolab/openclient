var TradingCloseEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingCloseEvent");
  }
  constructor(callback, t = TradingCloseParser) {
    super(callback, t);
  }
  get userID() {
    return this.getParser().userID;
  }
  getParser() {
    return this._parser;
  }
};
