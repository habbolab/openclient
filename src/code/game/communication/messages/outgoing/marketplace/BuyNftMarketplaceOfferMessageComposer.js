var BuyNftMarketplaceOfferMessageComposer = class {
  static {
    __name(this, "BuyNftMarketplaceOfferMessageComposer");
  }
  _array;
  constructor(productCode, price) {
    this._array = [productCode, price | 0];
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
