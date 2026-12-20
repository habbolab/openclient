var MultiProductContainer = class extends SingleProductContainer {
  static {
    __name(this, "MultiProductContainer");
  }
  constructor(unknownIHabboCatalog1, products, catalog) {
    super(unknownIHabboCatalog1, products, catalog);
  }
  initProductIcon(roomEngine, stuffData = null) {
    super.initProductIcon(roomEngine, stuffData);
    let multiContainer = this._view?.findChildByName("multiContainer");
    if (multiContainer != null) {
      multiContainer.visible = true;
    }
    let multiCounter = this._view?.findChildByName("multiCounter");
    if (multiCounter != null && this.firstProduct != null) {
      multiCounter.text = `x${this.firstProduct.productCount}`;
    }
    this.setClubIconLevel(this.offer.clubLevel);
  }
};
