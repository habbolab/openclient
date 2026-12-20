var RecycleRewardDisplayWrapper = class {
  constructor(productType, productClassId) {
    this._productType = productType;
    this._productClassId = productClassId;
  }
  static {
    __name(this, "RecycleRewardDisplayWrapper");
  }
  get productTypeId() {
    switch (this._productType) {
      case ProductTypeEnum.PRODUCT_TYPE_CHAT_STYLE:
        return ProductCategoryEnum.CHAT_STYLE;
      case ProductTypeEnum.PRODUCT_TYPE_ITEM:
        return ProductCategoryEnum.WALL_ITEM;
      case ProductTypeEnum.PRODUCT_TYPE_STUFF:
        return ProductCategoryEnum.FLOOR_ITEM;
      default:
        return ProductCategoryEnum.UNKNOWN;
    }
  }
  get itemTypeId() {
    return String(this._productClassId);
  }
  get petFigureString() {
    return "";
  }
  get figureSetIds() {
    return [];
  }
  get extraData() {
    return "";
  }
  get botFigureString() {
    return "";
  }
};
