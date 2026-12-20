var CreditBalanceParser = class {
  static {
    __name(this, "CreditBalanceParser");
  }
  _balance = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._balance = Number.parseInt(wrapper.readString(), 10);
    return true;
  }
  get balance() {
    return this._balance;
  }
};
