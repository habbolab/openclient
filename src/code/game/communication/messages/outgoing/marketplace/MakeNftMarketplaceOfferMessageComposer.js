var MakeNftMarketplaceOfferMessageComposer = class {
  static {
    __name(this, "MakeNftMarketplaceOfferMessageComposer");
  }
  _array;
  constructor(e, t, r) {
    this._array = [e | 0, t | 0, r | 0];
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
