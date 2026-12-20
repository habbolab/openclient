var IdentityAccountsMessageParser = class {
  static {
    __name(this, "IdentityAccountsMessageParser");
  }
  _accounts = null;
  flush() {
    this._accounts = null;
    return true;
  }
  parse(wrapper) {
    this._accounts = new Map();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._accounts.set(wrapper.readInteger(), wrapper.readString());
    return true;
  }
  get accounts() {
    return this._accounts;
  }
};
