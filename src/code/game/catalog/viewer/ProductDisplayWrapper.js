var ProductDisplayWrapper = class {
  constructor(product) {
    this._product = product;
  }
  static {
    __name(this, "ProductDisplayWrapper");
  }
  get productTypeId() {
    switch (this._product.productType) {
      case ProductTypeEnum.PRODUCT_TYPE_CHAT_STYLE:
        return ProductCategoryEnum.CHAT_STYLE;
      case ProductTypeEnum.PRODUCT_TYPE_RENTABLE_BOT:
        return ProductCategoryEnum.BOT;
    }
    return 0;
  }
  get itemTypeId() {
    return this._product.extraParam;
  }
  get petFigureString() {
    return "";
  }
  get botFigureString() {
    return this._product.extraParam;
  }
  get figureSetIds() {
    return [];
  }
  get extraData() {
    return "";
  }
  static isSupported(productType) {
    return (
      productType === ProductTypeEnum.PRODUCT_TYPE_CHAT_STYLE ||
      productType === ProductTypeEnum.PRODUCT_TYPE_RENTABLE_BOT
    );
  }
};
