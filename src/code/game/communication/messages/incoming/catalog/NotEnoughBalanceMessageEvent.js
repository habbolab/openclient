var NotEnoughBalanceMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NotEnoughBalanceMessageEvent");
  }
  constructor(callback) {
    super(callback, NotEnoughBalanceMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
