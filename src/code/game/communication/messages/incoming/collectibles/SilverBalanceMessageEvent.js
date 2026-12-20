var SilverBalanceMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SilverBalanceMessageEvent");
  }
  constructor(callback) {
    super(callback, SilverBalanceMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
