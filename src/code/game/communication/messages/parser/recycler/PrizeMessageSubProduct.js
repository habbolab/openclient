var PrizeMessageSubProduct = class {
  static {
    __name(this, "PrizeMessageSubProduct");
  }
  _productItemType;
  _productItemTypeId;
  constructor(wrapper) {
    this._productItemType = wrapper.readString();
    this._productItemTypeId = wrapper.readInteger();
  }
  get productItemType() {
    return this._productItemType;
  }
  get productItemTypeId() {
    return this._productItemTypeId;
  }
};
