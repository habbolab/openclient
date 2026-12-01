var MarketplaceMakeOfferResultParser = class {
  static {
    __name(this, "MarketplaceMakeOfferResultParser");
  }
  _result = 0;
  get result() {
    return this._result;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._result = e.readInteger();
    return true;
  }
};
