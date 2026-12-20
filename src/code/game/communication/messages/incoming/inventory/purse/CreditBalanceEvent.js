var CreditBalanceEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CreditBalanceEvent");
  }
  constructor(callback) {
    super(callback, CreditBalanceParser);
  }
  getParser() {
    return this._parser;
  }
};
