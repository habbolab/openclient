var PrizeContainer = class extends PrizeGridItem {
  static {
    __name(this, "PrizeContainer");
  }
  _productItemType;
  _productItemTypeId;
  _oddsLevelId;
  _furnitureData;
  constructor(productItemType, productItemTypeId, furnitureData, oddsLevelId, catalog) {
    super(catalog);
    this._productItemType = productItemType;
    this._productItemTypeId = productItemTypeId;
    this._furnitureData = furnitureData;
    this._oddsLevelId = oddsLevelId;
  }
  setIcon(roomEngine) {
    if (roomEngine != null) {
      this.initProductIcon(roomEngine, this._productItemType, this._productItemTypeId);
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
      let productData = null;
      if (this._productItemType === ProductTypeEnum.PRODUCT_TYPE_CHAT_STYLE) {
        productData = this.catalog?.getProductData(`chat_bubble_${this.productItemTypeId}`) ?? null;
      }
      return productData?.name ?? "";
    }
    return this._furnitureData.localizedName;
  }
};
