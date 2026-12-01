var ClubOfferExtendData = class extends ClubOfferData {
  static {
    __name(this, "ClubOfferExtendData");
  }
  _originalPrice;
  _originalActivityPointPrice;
  _originalActivityPointType;
  _subscriptionDaysLeft;
  constructor(e) {
    super(e);
    this._originalPrice = e.readInteger();
    this._originalActivityPointPrice = e.readInteger();
    this._originalActivityPointType = e.readInteger();
    this._subscriptionDaysLeft = e.readInteger();
  }
  get originalPrice() {
    return this._originalPrice * this.months;
  }
  get originalActivityPointPrice() {
    return this._originalActivityPointPrice * this.months;
  }
  get discountCreditAmount() {
    return this._originalPrice * this.months - this.priceCredits;
  }
  get discountActivityPointAmount() {
    return this.originalActivityPointPrice * this.months - this.priceActivityPoints;
  }
};
