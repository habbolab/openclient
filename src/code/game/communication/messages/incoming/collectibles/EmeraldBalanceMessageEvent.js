var EmeraldBalanceMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "EmeraldBalanceMessageEvent");
  }
  constructor(e) {
    super(e, EmeraldBalanceMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
