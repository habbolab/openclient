var TargetedOffer = class TargetedOffer extends TargetedOfferData {
  static {
    __name(this, "TargetedOffer");
  }
  static EXPIRATION_MARGIN_SECONDS = 10;
  _page = null;
  _previewCallbackId = 0;
  constructor(targetedOfferData = null) {
    super(targetedOfferData);
  }
  get offerId() {
    return 0;
  }
  get page() {
    return this._page;
  }
  set page(page) {
    this._page = page;
  }
  get priceType() {
    return this.priceInCredits > 0 && this.priceInActivityPoints > 0
      ? "price_type_credits_and_activitypoints"
      : this.priceInCredits > 0
        ? "price_type_credits"
        : this.priceInActivityPoints > 0
          ? "price_type_activitypoints"
          : "price_type_none";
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
    return this.productCode;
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
  get previewCallbackId() {
    return this._previewCallbackId;
  }
  set previewCallbackId(previewCallbackId) {
    this._previewCallbackId = previewCallbackId;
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
    return this.title;
  }
  get localizationDescription() {
    return this.description;
  }
  get disposed() {
    return false;
  }
  get priceInSilver() {
    return -1;
  }
  get priceInEmerald() {
    return 0;
  }
  isExpired() {
    return this.expirationTime > 0 && this.getSecondsRemaining() <= 0;
  }
  getSecondsRemaining() {
    let seconds = (this.expirationTime - getTimer()) / 1e3 - TargetedOffer.EXPIRATION_MARGIN_SECONDS;
    return Math.max(0, Math.floor(seconds));
  }
  checkPurseBalance(purse, quantity) {
    return !(
      purse == null ||
      purse.credits < this.priceInCredits * quantity ||
      purse.getActivityPointsForType(this.activityPointType) < this.priceInActivityPoints * quantity
    );
  }
  getLocalizedSubProductNames(catalog) {
    let names = [];
    for (let productCode of this.subProductCodes) {
      let productData = catalog.getProductData(productCode);
      names.push(productData?.name ?? productCode);
    }
    return names;
  }
  dispose() {}
  clone() {
    let targetedOffer = new TargetedOffer(this);
    targetedOffer.page = this.page;
    return targetedOffer;
  }
};
