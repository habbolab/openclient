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
  parse(wrapper) {
    this._result = wrapper.readInteger();
    this._tokenCount = wrapper.readInteger();
    return true;
  }
};
