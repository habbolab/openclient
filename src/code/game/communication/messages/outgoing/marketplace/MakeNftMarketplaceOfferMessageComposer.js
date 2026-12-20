var MakeNftMarketplaceOfferMessageComposer = class {
  static {
    __name(this, "MakeNftMarketplaceOfferMessageComposer");
  }
  _array;
  constructor(itemType, itemRef, price) {
    this._array = [itemType | 0, itemRef | 0, price | 0];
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
