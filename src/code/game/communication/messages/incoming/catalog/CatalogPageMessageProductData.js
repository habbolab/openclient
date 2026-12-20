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
  constructor(wrapper) {
    switch (((this.productType = wrapper.readString()), this.productType)) {
      case CatalogPageMessageProductData.PRODUCT_TYPE_BADGE:
        this.extraParam = wrapper.readString();
        this.productCount = 1;
        break;
      default:
        this.furniClassId = wrapper.readInteger();
        this.extraParam = wrapper.readString();
        this.productCount = wrapper.readInteger();
        this.uniqueLimitedItem = wrapper.readBoolean();
        if (this.uniqueLimitedItem) {
          this.uniqueLimitedItemSeriesSize = wrapper.readInteger();
          this.uniqueLimitedItemsLeft = wrapper.readInteger();
        }
        break;
    }
  }
};
