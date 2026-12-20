var GetCatalogIndexComposer = class {
  static {
    __name(this, "GetCatalogIndexComposer");
  }
  _data = [];
  constructor(catalogType) {
    this._data = [catalogType];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
