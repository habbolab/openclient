var PurchaseSnowWarGameTokensOfferComposer = class {
  static {
    __name(this, "PurchaseSnowWarGameTokensOfferComposer");
  }
  _data = [];
  constructor(offerId) {
    this._data.push(offerId);
  }
  get disposed() {
    return this._data === null;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
