var IdentityAccountsMessageParser = class {
  static {
    __name(this, "IdentityAccountsMessageParser");
  }
  _accounts = null;
  flush() {
    this._accounts = null;
    return true;
  }
  parse(e) {
    this._accounts = new Map();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._accounts.set(e.readInteger(), e.readString());
    return true;
  }
  get accounts() {
    return this._accounts;
  }
};
