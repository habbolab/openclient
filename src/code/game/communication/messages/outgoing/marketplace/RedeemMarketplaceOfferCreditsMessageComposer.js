var RedeemMarketplaceOfferCreditsMessageComposer = class {
  static {
    __name(this, "RedeemMarketplaceOfferCreditsMessageComposer");
  }
  _array = [];
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return false;
  }
};
