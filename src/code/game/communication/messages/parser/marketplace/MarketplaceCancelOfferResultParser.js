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
  parse(e) {
    this._offerId = e.readInteger();
    this._success = e.readBoolean();
    return true;
  }
};
