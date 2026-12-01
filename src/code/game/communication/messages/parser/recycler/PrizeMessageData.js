var PrizeMessageData = class {
  static {
    __name(this, "PrizeMessageData");
  }
  _subProductCount = 1;
  _productCode;
  _subProducts = [];
  _productItemType = "";
  _productItemTypeId = 0;
  constructor(e) {
    this._productCode = e.readString();
    this._subProductCount = e.readInteger();
    if (!this.isDeal) {
      this._productItemType = e.readString();
      this._productItemTypeId = e.readInteger();
    } else for (let t = 0; t < this._subProductCount; t++) this._subProducts.push(new PrizeMessageSubProduct(e));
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
