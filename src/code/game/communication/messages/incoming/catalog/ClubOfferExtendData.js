var ClubOfferExtendData = class extends ClubOfferData {
  static {
    __name(this, "ClubOfferExtendData");
  }
  _originalPrice;
  _originalActivityPointPrice;
  _originalActivityPointType;
  _subscriptionDaysLeft;
  constructor(wrapper) {
    super(wrapper);
    this._originalPrice = wrapper.readInteger();
    this._originalActivityPointPrice = wrapper.readInteger();
    this._originalActivityPointType = wrapper.readInteger();
    this._subscriptionDaysLeft = wrapper.readInteger();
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
