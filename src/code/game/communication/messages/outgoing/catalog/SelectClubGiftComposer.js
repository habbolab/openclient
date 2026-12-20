var SelectClubGiftComposer = class {
  static {
    __name(this, "SelectClubGiftComposer");
  }
  _productCode;
  constructor(productCode) {
    this._productCode = productCode;
  }
  getMessageArray() {
    return [this._productCode];
  }
  dispose() {
    this._productCode = null;
  }
};
