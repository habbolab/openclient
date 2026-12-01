var SilverBalanceMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SilverBalanceMessageEvent");
  }
  constructor(e) {
    super(e, SilverBalanceMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
