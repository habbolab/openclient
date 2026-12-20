var GetCatalogPageComposer = class {
  static {
    __name(this, "GetCatalogPageComposer");
  }
  _data = [];
  constructor(pageId, offerId, catalogType) {
    this._data = [pageId, offerId, catalogType];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
