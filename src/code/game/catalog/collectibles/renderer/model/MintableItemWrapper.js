var MintableItemWrapper = class {
  constructor(e, t) {
    this._productItem = e;
    this._amount = t;
  }
  static {
    __name(this, "MintableItemWrapper");
  }
  get productTypeId() {
    switch (this._productItem.itemType) {
      case CatalogPageMessageProductData.PRODUCT_TYPE_ITEM:
        return ProductCategoryEnum.WALL_ITEM;
      case CatalogPageMessageProductData.PRODUCT_TYPE_STUFF:
        return ProductCategoryEnum.FLOOR_ITEM;
      case CatalogPageMessageProductData.PRODUCT_TYPE_COLLECTIBLE:
        return ProductCategoryEnum.CLOTHING;
      default:
        return ProductCategoryEnum.UNKNOWN;
    }
  }
  get itemTypeId() {
    return String(this._productItem.itemTypeId);
  }
  get extraData() {
    return "";
  }
  get amount() {
    return this._amount;
  }
  set amount(e) {
    this._amount = e;
  }
  get petFigureString() {
    return "";
  }
  get figureSetIds() {
    return [];
  }
  get productItem() {
    return this._productItem;
  }
  get botFigureString() {
    return "";
  }
};
