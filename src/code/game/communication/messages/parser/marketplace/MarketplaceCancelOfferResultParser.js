var MarketplaceCancelOfferResultParser = class {
  static {
    __name(this, "MarketplaceCancelOfferResultParser");
  }
  _offerId = 0;
  _success = false;
  get success() {
    return this._success;
  }
  get offerId() {
    return this._offerId;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._offerId = wrapper.readInteger();
    this._success = wrapper.readBoolean();
    return true;
  }
};
