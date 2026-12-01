var CreditVaultStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CreditVaultStatusMessageEvent");
  }
  constructor(e) {
    super(e, CreditVaultStatusMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
