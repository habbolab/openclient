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
  parse(wrapper) {
    this._result = wrapper.readString();
    this._offerId = wrapper.readLong();
    this._price = wrapper.readInteger();
    return true;
  }
};
