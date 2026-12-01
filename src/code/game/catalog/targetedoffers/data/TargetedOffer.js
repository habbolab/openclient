var TargetedOffer = class TargetedOffer extends TargetedOfferData {
  static {
    __name(this, "TargetedOffer");
  }
  static EXPIRATION_MARGIN_SECONDS = 10;
  _page = null;
  _previewCallbackId = 0;
  constructor(e = null) {
    super(e);
  }
  get offerId() {
    return 0;
  }
  get page() {
    return this._page;
  }
  set page(e) {
    this._page = e;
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
  set previewCallbackId(e) {
    this._previewCallbackId = e;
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
    let e = (this.expirationTime - getTimer()) / 1e3 - TargetedOffer.EXPIRATION_MARGIN_SECONDS;
    return Math.max(0, Math.floor(e));
  }
  checkPurseBalance(e, t) {
    return !(
      e == null ||
      e.credits < this.priceInCredits * t ||
      e.getActivityPointsForType(this.activityPointType) < this.priceInActivityPoints * t
    );
  }
  getLocalizedSubProductNames(e) {
    let t = [];
    for (let r of this.subProductCodes) {
      let a = e.getProductData(r);
      t.push(a?.name ?? r);
    }
    return t;
  }
  dispose() {}
  clone() {
    let e = new TargetedOffer(this);
    e.page = this.page;
    return e;
  }
};
