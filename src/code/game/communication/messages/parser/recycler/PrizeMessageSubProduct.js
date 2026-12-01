var PrizeMessageSubProduct = class {
  static {
    __name(this, "PrizeMessageSubProduct");
  }
  _productItemType;
  _productItemTypeId;
  constructor(e) {
    this._productItemType = e.readString();
    this._productItemTypeId = e.readInteger();
  }
  get productItemType() {
    return this._productItemType;
  }
  get productItemTypeId() {
    return this._productItemTypeId;
  }
};
