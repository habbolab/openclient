var CreditVaultStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CreditVaultStatusMessageEvent");
  }
  constructor(callback) {
    super(callback, CreditVaultStatusMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
