var ClubBuyOfferData = class ClubBuyOfferData {
  constructor(e, t, r, a, s, o, d, c, f, l, b, _, u = false) {
    this._offerId = e;
    this._productCode = t;
    this._priceCredits = r;
    this._priceActivityPoints = a;
    this._priceActivityPointType = s;
    this._vip = o;
    this._months = d;
    this._extraDays = c;
    this._daysLeftAfterPurchase = f;
    this._year = l;
    this._month = b;
    this._day = _;
    this._giftable = u;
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
    let e = new ClubBuyOfferData(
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
    e.page = this._page;
    e.extraParameter = this._extraParameter;
    e.upgradeHcPeriodToVip = this._upgradeHcPeriodToVip;
    return e;
  }
  get disposed() {
    return this._disposed;
  }
  get extraParameter() {
    return this._extraParameter;
  }
  set extraParameter(e) {
    this._extraParameter = e;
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
  set page(e) {
    this._page = e;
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
  set upgradeHcPeriodToVip(e) {
    this._upgradeHcPeriodToVip = e;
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
  set previewCallbackId(e) {}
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
