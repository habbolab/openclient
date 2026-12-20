var ExtendRentOrBuyoutFurniMessageComposer = class {
  static {
    __name(this, "ExtendRentOrBuyoutFurniMessageComposer");
  }
  _data;
  constructor(isItem, roomObjectId, isBuyout) {
    this._data = [isItem, roomObjectId, isBuyout];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
