var PurchaseFromCatalogComposer = class {
  static {
    __name(this, "PurchaseFromCatalogComposer");
  }
  _data = [];
  constructor(pageId, offerId, extraData, quantity) {
    this._data.push(pageId);
    this._data.push(offerId);
    this._data.push(extraData);
    this._data.push(quantity);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {}
};
