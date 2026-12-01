var CatalogPageMessageProductData = class CatalogPageMessageProductData {
  static {
    __name(this, "CatalogPageMessageProductData");
  }
  static PRODUCT_TYPE_BADGE = "b";
  static PRODUCT_TYPE_COLLECTIBLE = "cl";
  static PRODUCT_TYPE_EFFECT = "e";
  static PRODUCT_TYPE_ITEM = "i";
  static PRODUCT_TYPE_STUFF = "s";
  productType;
  furniClassId = 0;
  extraParam;
  productCount;
  uniqueLimitedItem = false;
  uniqueLimitedItemSeriesSize = 0;
  uniqueLimitedItemsLeft = 0;
  constructor(e) {
    switch (((this.productType = e.readString()), this.productType)) {
      case CatalogPageMessageProductData.PRODUCT_TYPE_BADGE:
        this.extraParam = e.readString();
        this.productCount = 1;
        break;
      default:
        this.furniClassId = e.readInteger();
        this.extraParam = e.readString();
        this.productCount = e.readInteger();
        this.uniqueLimitedItem = e.readBoolean();
        if (this.uniqueLimitedItem) {
          this.uniqueLimitedItemSeriesSize = e.readInteger();
          this.uniqueLimitedItemsLeft = e.readInteger();
        }
        break;
    }
  }
};
