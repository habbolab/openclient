var GameTokensOffer = class GameTokensOffer {
  constructor(e, t, r, a, s) {
    this._offerId = e;
    this._localizationId = t;
    this._priceInCredits = r;
    this._priceInActivityPoints = a;
    this._activityPointType = s;
  }
  static {
    __name(this, "GameTokensOffer");
  }
  _page = null;
  dispose() {}
  get disposed() {
    return false;
  }
  clone() {
    let e = new GameTokensOffer(
      this._offerId,
      this._localizationId,
      this._priceInCredits,
      this._priceInActivityPoints,
      this._activityPointType,
    );
    e.page = this._page;
    return e;
  }
  get offerId() {
    return this._offerId;
  }
  get localizationId() {
    return this._localizationId;
  }
  get priceInCredits() {
    return this._priceInCredits;
  }
  get priceInActivityPoints() {
    return this._priceInActivityPoints;
  }
  get activityPointType() {
    return this._activityPointType;
  }
  get priceInSilver() {
    return -1;
  }
  get giftable() {
    return false;
  }
  get productContainer() {
    return null;
  }
  get product() {
    return this.productContainer?.firstProduct ?? null;
  }
  get gridItem() {
    return null;
  }
  get pricingModel() {
    return "";
  }
  get priceType() {
    return Offer.PRICE_TYPE_CREDITS;
  }
  get previewCallbackId() {
    return 0;
  }
  set previewCallbackId(e) {}
  get bundlePurchaseAllowed() {
    return false;
  }
  get isRentOffer() {
    return false;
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
    return "${" + this.localizationId + "}";
  }
  get localizationDescription() {
    return "${" + this.localizationId + "}";
  }
  get priceInEmerald() {
    return 0;
  }
  set page(e) {
    this._page = e;
  }
  get page() {
    return this._page;
  }
};
