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
  parse(e) {
    this._result = e.readInteger();
    this._buyResultOfferId = e.readInteger();
    this._buyResultNewPrice = e.readInteger();
    this._requestedOfferId = e.readInteger();
    return true;
  }
};
