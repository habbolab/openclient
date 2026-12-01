var GetMarketplaceOwnOffersMessageComposer = class GetMarketplaceOwnOffersMessageComposer {
  static {
    __name(this, "GetMarketplaceOwnOffersMessageComposer");
  }
  static DEFAULT_CATEGORY = 1;
  _array = [];
  constructor(e = GetMarketplaceOwnOffersMessageComposer.DEFAULT_CATEGORY) {
    this._array.push(e);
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
