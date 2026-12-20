var LtdRaffleEnteredMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "LtdRaffleEnteredMessageEvent");
  }
  constructor(callback) {
    super(callback, LtdRaffleEnteredMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
