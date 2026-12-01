var PurchaseSnowWarGameTokensOfferComposer = class {
  static {
    __name(this, "PurchaseSnowWarGameTokensOfferComposer");
  }
  _data = [];
  constructor(e) {
    this._data.push(e);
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
