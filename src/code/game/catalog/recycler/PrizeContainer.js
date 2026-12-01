var PrizeContainer = class extends PrizeGridItem {
  static {
    __name(this, "PrizeContainer");
  }
  _productItemType;
  _productItemTypeId;
  _oddsLevelId;
  _furnitureData;
  constructor(e, t, r, a, s) {
    super(s);
    this._productItemType = e;
    this._productItemTypeId = t;
    this._furnitureData = r;
    this._oddsLevelId = a;
  }
  setIcon(e) {
    if (e != null) {
      this.initProductIcon(e, this._productItemType, this._productItemTypeId);
    }
  }
  get productItemType() {
    return this._productItemType;
  }
  get productItemTypeId() {
    return this._productItemTypeId;
  }
  get oddsLevelId() {
    return this._oddsLevelId;
  }
  get title() {
    if (this._furnitureData == null) {
      let e = null;
      if (this._productItemType === ProductTypeEnum.PRODUCT_TYPE_CHAT_STYLE) {
        e = this.catalog?.getProductData(`chat_bubble_${this.productItemTypeId}`) ?? null;
      }
      return e?.name ?? "";
    }
    return this._furnitureData.localizedName;
  }
};
