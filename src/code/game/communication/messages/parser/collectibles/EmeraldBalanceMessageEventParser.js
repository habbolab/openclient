var EmeraldBalanceMessageEventParser = class {
  static {
    __name(this, "EmeraldBalanceMessageEventParser");
  }
  _emeraldBalance = 0;
  get emeraldBalance() {
    return this._emeraldBalance;
  }
  flush() {
    this._emeraldBalance = 0;
    return true;
  }
  parse(e) {
    this._emeraldBalance = e.readInteger();
    return true;
  }
};
