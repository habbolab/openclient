var LtdRaffleResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "LtdRaffleResultMessageEvent");
  }
  constructor(callback) {
    super(callback, LtdRaffleResultMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
