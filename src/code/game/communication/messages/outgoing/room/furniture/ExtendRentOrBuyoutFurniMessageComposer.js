var ExtendRentOrBuyoutFurniMessageComposer = class {
  static {
    __name(this, "ExtendRentOrBuyoutFurniMessageComposer");
  }
  _data;
  constructor(e, t, r) {
    this._data = [e, t, r];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
