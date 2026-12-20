var GetNftMarketplaceItemStatsComposer = class {
  static {
    __name(this, "GetNftMarketplaceItemStatsComposer");
  }
  _array;
  constructor(productCode) {
    this._array = [productCode];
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
