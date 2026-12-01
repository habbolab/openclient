var CollectiblesProductItem = class {
  static {
    __name(this, "CollectiblesProductItem");
  }
  itemTypeId;
  startTime;
  endTime;
  regionLocked;
  price;
  limitedEdition;
  itemType;
  constructor(e) {
    switch (
      ((this.itemTypeId = e.readInteger()),
      (this.startTime = e.readInteger()),
      (this.endTime = e.readInteger()),
      (this.regionLocked = e.readBoolean()),
      (this.price = e.readInteger()),
      (this.limitedEdition = e.readBoolean()),
      e.readShort())
    ) {
      case 0:
        this.itemType = CatalogPageMessageProductData.PRODUCT_TYPE_STUFF;
        break;
      case 1:
        this.itemType = CatalogPageMessageProductData.PRODUCT_TYPE_ITEM;
        break;
      case 2:
        this.itemType = CatalogPageMessageProductData.PRODUCT_TYPE_COLLECTIBLE;
        break;
      default:
        this.itemType = CatalogPageMessageProductData.PRODUCT_TYPE_STUFF;
        break;
    }
  }
};
