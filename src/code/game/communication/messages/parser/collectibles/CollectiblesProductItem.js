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
  constructor(wrapper) {
    switch (
      ((this.itemTypeId = wrapper.readInteger()),
      (this.startTime = wrapper.readInteger()),
      (this.endTime = wrapper.readInteger()),
      (this.regionLocked = wrapper.readBoolean()),
      (this.price = wrapper.readInteger()),
      (this.limitedEdition = wrapper.readBoolean()),
      wrapper.readShort())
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
