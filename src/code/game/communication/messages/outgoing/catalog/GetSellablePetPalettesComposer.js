var GetSellablePetPalettesComposer = class {
  static {
    __name(this, "GetSellablePetPalettesComposer");
  }
  _data = [];
  constructor(productCode) {
    this._data = [productCode];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
