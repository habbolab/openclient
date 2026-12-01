var MarketplaceCanMakeOfferResultParser = class {
  static {
    __name(this, "MarketplaceCanMakeOfferResultParser");
  }
  _tokenCount = 0;
  _result = 0;
  get tokenCount() {
    return this._tokenCount;
  }
  get resultCode() {
    return this._result;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._result = e.readInteger();
    this._tokenCount = e.readInteger();
    return true;
  }
};
