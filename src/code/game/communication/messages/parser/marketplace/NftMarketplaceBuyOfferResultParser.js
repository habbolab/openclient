var NftMarketplaceBuyOfferResultParser = class {
  static {
    __name(this, "NftMarketplaceBuyOfferResultParser");
  }
  _result = null;
  _offerId = NaN;
  _price = 0;
  get result() {
    return this._result;
  }
  get offerId() {
    return this._offerId;
  }
  get price() {
    return this._price;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._result = e.readString();
    this._offerId = e.readLong();
    this._price = e.readInteger();
    return true;
  }
};
