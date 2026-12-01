var CreditBalanceEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CreditBalanceEvent");
  }
  constructor(e) {
    super(e, CreditBalanceParser);
  }
  getParser() {
    return this._parser;
  }
};
