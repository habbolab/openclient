var GetMarketplaceOffersMessageComposer = class {
  static {
    __name(this, "GetMarketplaceOffersMessageComposer");
  }
  _array = [];
  constructor(e, t, r, a, s = true, o = MarketplaceOfferSource.ALL) {
    this._array.push(e);
    this._array.push(t);
    this._array.push(r);
    this._array.push(a);
    this._array.push(s);
    this._array.push(o);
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
