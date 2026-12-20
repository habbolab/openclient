var IdentityAccountsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IdentityAccountsEvent");
  }
  constructor(callback) {
    super(callback, IdentityAccountsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
