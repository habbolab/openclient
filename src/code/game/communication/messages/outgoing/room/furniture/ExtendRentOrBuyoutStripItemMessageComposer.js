var ExtendRentOrBuyoutStripItemMessageComposer = class {
  static {
    __name(this, "ExtendRentOrBuyoutStripItemMessageComposer");
  }
  _data;
  constructor(stripId, isBuyout) {
    this._data = [stripId, isBuyout];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
