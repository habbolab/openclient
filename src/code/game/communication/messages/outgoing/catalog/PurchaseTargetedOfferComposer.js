var PurchaseTargetedOfferComposer = class {
  static {
    __name(this, "PurchaseTargetedOfferComposer");
  }
  _data = [];
  constructor(e, t) {
    this._data.push(e);
    this._data.push(t);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
