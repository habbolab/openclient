var GameTokensOffer = class GameTokensOffer {
  constructor(offerId, localizationId, priceInCredits, priceInActivityPoints, activityPointType) {
    this._offerId = offerId;
    this._localizationId = localizationId;
    this._priceInCredits = priceInCredits;
    this._priceInActivityPoints = priceInActivityPoints;
    this._activityPointType = activityPointType;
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
    let gameTokensOffer = new GameTokensOffer(
      this._offerId,
      this._localizationId,
      this._priceInCredits,
      this._priceInActivityPoints,
      this._activityPointType,
    );
    gameTokensOffer.page = this._page;
    return gameTokensOffer;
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
  set previewCallbackId(callbackId) {}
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
  set page(page) {
    this._page = page;
  }
  get page() {
    return this._page;
  }
};
