var CancelMarketplaceOfferMessageComposer = class {
  static {
    __name(this, "CancelMarketplaceOfferMessageComposer");
  }
  _array = [];
  constructor(offerId) {
    this._array.push(offerId);
  }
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
