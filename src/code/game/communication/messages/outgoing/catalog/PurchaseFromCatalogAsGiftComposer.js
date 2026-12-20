var PurchaseFromCatalogAsGiftComposer = class {
  static {
    __name(this, "PurchaseFromCatalogAsGiftComposer");
  }
  _data = [];
  constructor(pageId, offerId, extraData, receiverName, message, stuffType, boxType, ribbonType, showPurchaserName) {
    this._data.push(pageId);
    this._data.push(offerId);
    this._data.push(extraData);
    this._data.push(receiverName);
    this._data.push(message);
    this._data.push(stuffType);
    this._data.push(boxType);
    this._data.push(ribbonType);
    this._data.push(showPurchaserName);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
