var NftStorePurchaseMessageComposer = class {
  static {
    __name(this, "NftStorePurchaseMessageComposer");
  }
  _data = [];
  constructor(productCode, extraParameter) {
    this._data.push(productCode);
    this._data.push(extraParameter);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
