var GetCatalogPageExpirationComposer = class {
  static {
    __name(this, "GetCatalogPageExpirationComposer");
  }
  _data = [];
  constructor(pageId) {
    this._data.push(pageId);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
