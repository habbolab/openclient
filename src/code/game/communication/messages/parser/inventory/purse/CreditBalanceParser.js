var CreditBalanceParser = class {
  static {
    __name(this, "CreditBalanceParser");
  }
  _balance = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._balance = Number.parseInt(e.readString(), 10);
    return true;
  }
  get balance() {
    return this._balance;
  }
};
