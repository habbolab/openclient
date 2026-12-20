var PurchaseTargetedOfferComposer = class {
  static {
    __name(this, "PurchaseTargetedOfferComposer");
  }
  _data = [];
  constructor(offerId, quantity) {
    this._data.push(offerId);
    this._data.push(quantity);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
