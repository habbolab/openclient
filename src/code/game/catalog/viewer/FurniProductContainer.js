var FurniProductContainer = class extends ProductContainer {
  constructor(t, r, a, s) {
    super(t, r, a);
    this._furnitureData = s;
  }
  static {
    __name(this, "FurniProductContainer");
  }
  initProductIcon(t, r = null) {
    let a = null;
    switch (this._furnitureData.type) {
      case "s":
        a = this.catalog?.roomEngine?.getFurnitureIcon(this._furnitureData.id, this);
        break;
      case "i":
        a = this.catalog?.roomEngine?.getWallItemIcon(this._furnitureData.id, this);
        break;
    }
    if (a?.data != null) {
      this.setIconImage(a.data, true);
    }
  }
  activate() {
    super.activate();
    let t = this._offer.page?.isBuilderPage ?? false;
    if (this._offer.offerId > -1) {
      this.catalog?.sendGetProductOffer(this._offer.offerId);
    } else {
      if (this._furnitureData.rentOfferId > -1 && !t) {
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
