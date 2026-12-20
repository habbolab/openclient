var CatalogPageMessageOfferData = class {
  static {
    __name(this, "CatalogPageMessageOfferData");
  }
  offerId;
  localizationId;
  isRent;
  priceInCredits;
  priceInActivityPoints;
  priceInSilver;
  activityPointType;
  giftable;
  products;
  clubLevel;
  bundlePurchaseAllowed;
  previewImage;
  constructor(wrapper) {
    this.offerId = wrapper.readInteger();
    this.localizationId = wrapper.readString();
    this.isRent = wrapper.readBoolean();
    this.priceInCredits = wrapper.readInteger();
    this.priceInActivityPoints = wrapper.readInteger();
    this.activityPointType = wrapper.readInteger();
    this.priceInSilver = wrapper.readInteger();
    this.giftable = wrapper.readBoolean();
    let count = wrapper.readInteger();
    this.products = [];
    for (let i = 0; i < count; i++) this.products.push(new CatalogPageMessageProductData(wrapper));
    this.clubLevel = wrapper.readInteger();
    this.bundlePurchaseAllowed = wrapper.readBoolean();
    wrapper.readBoolean();
    this.previewImage = wrapper.readString();
  }
};
