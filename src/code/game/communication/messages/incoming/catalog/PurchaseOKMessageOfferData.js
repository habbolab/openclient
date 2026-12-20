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
  constructor(wrapper) {
    this.offerId = wrapper.readInteger();
    this.localizationId = wrapper.readString();
    this.isRent = wrapper.readBoolean();
    this.priceInCredits = wrapper.readInteger();
    this.priceInActivityPoints = wrapper.readInteger();
    this.activityPointType = wrapper.readInteger();
    this.giftable = wrapper.readBoolean();
    let count = wrapper.readInteger();
    this.products = [];
    for (let i = 0; i < count; i++) this.products.push(new CatalogPageMessageProductData(wrapper));
    this.clubLevel = wrapper.readInteger();
    this.bundlePurchaseAllowed = wrapper.readBoolean();
  }
};
