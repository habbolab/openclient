var MultiProductContainer = class extends SingleProductContainer {
  static {
    __name(this, "MultiProductContainer");
  }
  constructor(e, t, r) {
    super(e, t, r);
  }
  initProductIcon(e, t = null) {
    super.initProductIcon(e, t);
    let r = this._view?.findChildByName("multiContainer");
    if (r != null) {
      r.visible = true;
    }
    let a = this._view?.findChildByName("multiCounter");
    if (a != null && this.firstProduct != null) {
      a.text = `x${this.firstProduct.productCount}`;
    }
    this.setClubIconLevel(this.offer.clubLevel);
  }
};
