var PurchaseOKMessageOfferData = class {
  static {
    __name(this, "PurchaseOKMessageOfferData");
  }
  offerId;
  localizationId;
  isRent;
  priceInCredits;
  priceInActivityPoints;
  activityPointType;
  giftable;
  products;
  clubLevel;
  bundlePurchaseAllowed;
  constructor(e) {
    this.offerId = e.readInteger();
    this.localizationId = e.readString();
    this.isRent = e.readBoolean();
    this.priceInCredits = e.readInteger();
    this.priceInActivityPoints = e.readInteger();
    this.activityPointType = e.readInteger();
    this.giftable = e.readBoolean();
    let t = e.readInteger();
    this.products = [];
    for (let r = 0; r < t; r++) this.products.push(new CatalogPageMessageProductData(e));
    this.clubLevel = e.readInteger();
    this.bundlePurchaseAllowed = e.readBoolean();
  }
};
