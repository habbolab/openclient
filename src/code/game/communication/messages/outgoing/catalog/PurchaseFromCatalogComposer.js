var PurchaseFromCatalogComposer = class {
  static {
    __name(this, "PurchaseFromCatalogComposer");
  }
  _data = [];
  constructor(e, t, r, a) {
    this._data.push(e);
    this._data.push(t);
    this._data.push(r);
    this._data.push(a);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {}
};
