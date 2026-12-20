var SilverBalanceMessageEventParser = class {
  static {
    __name(this, "SilverBalanceMessageEventParser");
  }
  _silverBalance = 0;
  get silverBalance() {
    return this._silverBalance;
  }
  flush() {
    this._silverBalance = 0;
    return true;
  }
  parse(wrapper) {
    this._silverBalance = wrapper.readInteger();
    return true;
  }
};
