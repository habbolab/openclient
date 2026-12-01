var TradingOpenEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradingOpenEvent");
  }
  constructor(e, t = TradingOpenParser) {
    super(e, t);
  }
  get userID() {
    return this.getParser().userID;
  }
  get userCanTrade() {
    return this.getParser().userCanTrade;
  }
  get otherUserID() {
    return this.getParser().otherUserID;
  }
  get otherUserCanTrade() {
    return this.getParser().otherUserCanTrade;
  }
  getParser() {
    return this._parser;
  }
};
