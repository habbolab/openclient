var TradeSilverFeeParser = class {
  static {
    __name(this, "TradeSilverFeeParser");
  }
  _silverFee = -1;
  flush() {
    this._silverFee = -1;
    return true;
  }
  parse(wrapper) {
    this._silverFee = wrapper.readInteger();
    return true;
  }
  get silverFee() {
    return this._silverFee;
  }
};
