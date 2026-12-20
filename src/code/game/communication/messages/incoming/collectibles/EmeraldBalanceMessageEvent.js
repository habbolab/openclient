var EmeraldBalanceMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "EmeraldBalanceMessageEvent");
  }
  constructor(callback) {
    super(callback, EmeraldBalanceMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
