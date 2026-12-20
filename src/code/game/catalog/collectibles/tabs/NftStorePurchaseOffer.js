var NftStorePurchaseOffer = class NftStorePurchaseOffer {
  constructor(nftStoreOffer) {
    this._nftStoreOffer = nftStoreOffer;
  }
  static {
    __name(this, "NftStorePurchaseOffer");
  }
  dispose() {}
  get disposed() {
    return false;
  }
  clone() {
    return new NftStorePurchaseOffer(this._nftStoreOffer);
  }
  get offerId() {
    return 0;
  }
  get priceInActivityPoints() {
    return 0;
  }
  get activityPointType() {
    return 0;
  }
  get priceInCredits() {
    return 0;
  }
  get priceInSilver() {
    return 0;
  }
  get page() {
    return null;
  }
  set page(catalogPage) {}
  get priceType() {
    return Offer.PRICE_TYPE_SILVER;
  }
  get product() {
    return null;
  }
  get productContainer() {
    return null;
  }
  get gridItem() {
    return null;
  }
  get localizationId() {
    return this._nftStoreOffer.productCode;
  }
  get bundlePurchaseAllowed() {
    return false;
  }
  get isRentOffer() {
    return false;
  }
  get giftable() {
    return false;
  }
  get pricingModel() {
    return "";
  }
  set previewCallbackId(callbackId) {}
  get previewCallbackId() {
    return 0;
  }
  get clubLevel() {
    return 0;
  }
  get badgeCode() {
    return "";
  }
  get extraChatStyleCode() {
    return "";
  }
  get localizationName() {
    return "";
  }
  get localizationDescription() {
    return "";
  }
  get productCode() {
    return this._nftStoreOffer.productCode;
  }
  get priceInEmerald() {
    return this._nftStoreOffer.emeraldPrice;
  }
  get productInfo() {
    return this._nftStoreOffer.productInfo;
  }
};
