var LtdRaffleResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "LtdRaffleResultMessageEvent");
  }
  constructor(e) {
    super(e, LtdRaffleResultMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
