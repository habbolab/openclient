var BuyNftMarketplaceOfferMessageComposer = class {
  static {
    __name(this, "BuyNftMarketplaceOfferMessageComposer");
  }
  _array;
  constructor(e, t) {
    this._array = [e, t | 0];
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return false;
  }
};
