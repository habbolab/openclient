var MultiProductContainer = class extends SingleProductContainer {
  static {
    __name(this, "MultiProductContainer");
  }
  constructor(unknownIHabboCatalog1, t, catalog) {
    super(unknownIHabboCatalog1, t, catalog);
  }
  initProductIcon(roomEngine, stuffData = null) {
    super.initProductIcon(roomEngine, stuffData);
    let childByName = this._view?.findChildByName("multiContainer");
    if (childByName != null) {
      childByName.visible = true;
    }
    let childByName2 = this._view?.findChildByName("multiCounter");
    if (childByName2 != null && this.firstProduct != null) {
      childByName2.text = `x${this.firstProduct.productCount}`;
    }
    this.setClubIconLevel(this.offer.clubLevel);
  }
};
