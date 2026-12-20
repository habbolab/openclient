var PurchaseMintTokenMessageComposer = class {
  static {
    __name(this, "PurchaseMintTokenMessageComposer");
  }
  _data = [];
  constructor(offerId, extraParameter) {
    this._data.push(offerId);
    this._data.push(extraParameter);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
