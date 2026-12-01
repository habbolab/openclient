var NftMarketplaceMakeOfferResultParser = class {
  static {
    __name(this, "NftMarketplaceMakeOfferResultParser");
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
