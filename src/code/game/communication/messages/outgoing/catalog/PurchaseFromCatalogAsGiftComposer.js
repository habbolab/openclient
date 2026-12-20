var PurchaseFromCatalogAsGiftComposer = class {
  static {
    __name(this, "PurchaseFromCatalogAsGiftComposer");
  }
  _data = [];
  constructor(pageId, offerId, extraData, receiverName, message, o, d, c, f) {
    this._data.push(pageId);
    this._data.push(offerId);
    this._data.push(extraData);
    this._data.push(receiverName);
    this._data.push(message);
    this._data.push(o);
    this._data.push(d);
    this._data.push(c);
    this._data.push(f);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
