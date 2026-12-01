var CancelAllMarketplaceOffersMessageComposer = class {
  static {
    __name(this, "CancelAllMarketplaceOffersMessageComposer");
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
