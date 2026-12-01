var IdentityAccountsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IdentityAccountsEvent");
  }
  constructor(e) {
    super(e, IdentityAccountsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
