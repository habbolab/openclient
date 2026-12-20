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
  parse(wrapper) {
    this._result = wrapper.readInteger();
    return true;
  }
};
