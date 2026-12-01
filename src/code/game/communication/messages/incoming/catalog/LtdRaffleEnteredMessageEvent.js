var LtdRaffleEnteredMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "LtdRaffleEnteredMessageEvent");
  }
  constructor(e) {
    super(e, LtdRaffleEnteredMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
