var NotEnoughBalanceMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NotEnoughBalanceMessageEvent");
  }
  constructor(e) {
    super(e, NotEnoughBalanceMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
