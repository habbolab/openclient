var MintTokenPurchaseOffer = class MintTokenPurchaseOffer {
  constructor(mintTokenOffer) {
    this._mintTokenOffer = mintTokenOffer;
  }
  static {
    __name(this, "MintTokenPurchaseOffer");
  }
  dispose() {}
  get disposed() {
    return false;
  }
  clone() {
    return new MintTokenPurchaseOffer(this._mintTokenOffer);
  }
  get offerId() {
    return this._mintTokenOffer.offerId;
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
    return this._mintTokenOffer.silverPrice;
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
    return this._mintTokenOffer.productCode;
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
  get priceInEmerald() {
    return 0;
  }
};
