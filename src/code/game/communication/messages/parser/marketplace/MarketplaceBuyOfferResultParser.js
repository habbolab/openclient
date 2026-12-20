var MarketplaceBuyOfferResultParser = class {
  static {
    __name(this, "MarketplaceBuyOfferResultParser");
  }
  _result = 0;
  _buyResultOfferId = -1;
  _buyResultNewPrice = -1;
  _requestedOfferId = -1;
  get result() {
    return this._result;
  }
  get offerId() {
    return this._buyResultOfferId;
  }
  get newPrice() {
    return this._buyResultNewPrice;
  }
  get requestedOfferId() {
    return this._requestedOfferId;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._result = wrapper.readInteger();
    this._buyResultOfferId = wrapper.readInteger();
    this._buyResultNewPrice = wrapper.readInteger();
    this._requestedOfferId = wrapper.readInteger();
    return true;
  }
};
