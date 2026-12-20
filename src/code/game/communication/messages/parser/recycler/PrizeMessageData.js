var PrizeMessageData = class {
  static {
    __name(this, "PrizeMessageData");
  }
  _subProductCount = 1;
  _productCode;
  _subProducts = [];
  _productItemType = "";
  _productItemTypeId = 0;
  constructor(wrapper) {
    this._productCode = wrapper.readString();
    this._subProductCount = wrapper.readInteger();
    if (!this.isDeal) {
      this._productItemType = wrapper.readString();
      this._productItemTypeId = wrapper.readInteger();
    } else for (let i = 0; i < this._subProductCount; i++) this._subProducts.push(new PrizeMessageSubProduct(wrapper));
  }
  get productItemType() {
    return this._productItemType;
  }
  get productItemTypeId() {
    return this._productItemTypeId;
  }
  get isDeal() {
    return this._subProductCount > 1;
  }
  get subProducts() {
    return this._subProducts;
  }
  get productCode() {
    return this._productCode;
  }
};
