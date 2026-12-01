var SelectClubGiftComposer = class {
  static {
    __name(this, "SelectClubGiftComposer");
  }
  _productCode;
  constructor(e) {
    this._productCode = e;
  }
  getMessageArray() {
    return [this._productCode];
  }
  dispose() {
    this._productCode = null;
  }
};
