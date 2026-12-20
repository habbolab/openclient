var ClubBuyOfferData = class ClubBuyOfferData {
  constructor(
    offerId,
    productCode,
    priceCredits,
    priceActivityPoints,
    priceActivityPointType,
    vip,
    months,
    extraDays,
    daysLeftAfterPurchase,
    year,
    month,
    day,
    giftable = false,
  ) {
    this._offerId = offerId;
    this._productCode = productCode;
    this._priceCredits = priceCredits;
    this._priceActivityPoints = priceActivityPoints;
    this._priceActivityPointType = priceActivityPointType;
    this._vip = vip;
    this._months = months;
    this._extraDays = extraDays;
    this._daysLeftAfterPurchase = daysLeftAfterPurchase;
    this._year = year;
    this._month = month;
    this._day = day;
    this._giftable = giftable;
  }
  static {
    __name(this, "ClubBuyOfferData");
  }
  _page = null;
  _upgradeHcPeriodToVip = false;
  _disposed = false;
  _extraParameter = null;
  dispose() {
    if (!this.disposed) {
      this._disposed = true;
      this._page = null;
    }
  }
  clone() {
    let clubBuyOfferData = new ClubBuyOfferData(
      this._offerId,
      this._productCode,
      this._priceCredits,
      this._priceActivityPoints,
      this._priceActivityPointType,
      this._vip,
      this._months,
      this._extraDays,
      this._daysLeftAfterPurchase,
      this._year,
      this._month,
      this._day,
      this._giftable,
    );
    clubBuyOfferData.page = this._page;
    clubBuyOfferData.extraParameter = this._extraParameter;
    clubBuyOfferData.upgradeHcPeriodToVip = this._upgradeHcPeriodToVip;
    return clubBuyOfferData;
  }
  get disposed() {
    return this._disposed;
  }
  get extraParameter() {
    return this._extraParameter;
  }
  set extraParameter(extraParameter) {
    this._extraParameter = extraParameter;
  }
  get offerId() {
    return this._offerId;
  }
  get productCode() {
    return this._productCode;
  }
  get priceCredits() {
    return this._priceCredits;
  }
  get vip() {
    return this._vip;
  }
  get months() {
    return this._months;
  }
  get extraDays() {
    return this._extraDays;
  }
  get daysLeftAfterPurchase() {
    return this._daysLeftAfterPurchase;
  }
  get year() {
    return this._year;
  }
  get month() {
    return this._month;
  }
  get day() {
    return this._day;
  }
  get isGiftable() {
    return this._giftable;
  }
  get priceInActivityPoints() {
    return this._priceActivityPoints;
  }
  get activityPointType() {
    return this._priceActivityPointType;
  }
  get priceInCredits() {
    return this._priceCredits;
  }
  get page() {
    return this._page;
  }
  set page(page) {
    this._page = page;
  }
  get priceType() {
    return Offer.PRICE_TYPE_CREDITS;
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
  get localizationId() {
    return this._productCode;
  }
  get upgradeHcPeriodToVip() {
    return this._upgradeHcPeriodToVip;
  }
  set upgradeHcPeriodToVip(upgradeHcPeriodToVip) {
    this._upgradeHcPeriodToVip = upgradeHcPeriodToVip;
  }
  get bundlePurchaseAllowed() {
    return false;
  }
  get isRentOffer() {
    return false;
  }
  get giftable() {
    return this._giftable;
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
    return "${" + this.localizationId + "}";
  }
  get localizationDescription() {
    return "${" + this.localizationId + "}";
  }
  get priceInSilver() {
    return -1;
  }
  get priceInEmerald() {
    return 0;
  }
};
