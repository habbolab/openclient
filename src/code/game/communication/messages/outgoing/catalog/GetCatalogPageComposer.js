var GetCatalogPageComposer = class {
  static {
    __name(this, "GetCatalogPageComposer");
  }
  _data = [];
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
