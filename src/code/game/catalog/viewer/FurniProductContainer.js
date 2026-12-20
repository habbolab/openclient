var FurniProductContainer = class extends ProductContainer {
  constructor(unknownIHabboCatalog1, products, catalog, furnitureData) {
    super(unknownIHabboCatalog1, products, catalog);
    this._furnitureData = furnitureData;
  }
  static {
    __name(this, "FurniProductContainer");
  }
  initProductIcon(roomEngine, stuffData = null) {
    let iconResult = null;
    switch (this._furnitureData.type) {
      case "s":
        iconResult = this.catalog?.roomEngine?.getFurnitureIcon(this._furnitureData.id, this);
        break;
      case "i":
        iconResult = this.catalog?.roomEngine?.getWallItemIcon(this._furnitureData.id, this);
        break;
    }
    if (iconResult?.data != null) {
      this.setIconImage(iconResult.data, true);
    }
  }
  activate() {
    super.activate();
    let isBuilderPage = this._offer.page?.isBuilderPage ?? false;
    if (this._offer.offerId > -1) {
      this.catalog?.sendGetProductOffer(this._offer.offerId);
    } else {
      if (this._furnitureData.rentOfferId > -1 && !isBuilderPage) {
        this.catalog?.sendGetProductOffer(this._furnitureData.rentOfferId);
      } else {
        if (this._furnitureData.purchaseOfferId > -1) {
          this.catalog?.sendGetProductOffer(this._furnitureData.purchaseOfferId);
        }
      }
    }
  }
  get isLazy() {
    return true;
  }
};
