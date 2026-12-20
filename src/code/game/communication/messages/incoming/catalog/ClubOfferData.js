var ClubOfferData = class {
  static {
    __name(this, "ClubOfferData");
  }
  offerId;
  productCode;
  priceCredits;
  priceActivityPoints;
  priceActivityPointType;
  vip;
  months;
  extraDays;
  daysLeftAfterPurchase;
  year;
  month;
  day;
  isGiftable;
  constructor(wrapper) {
    this.offerId = wrapper.readInteger();
    this.productCode = wrapper.readString();
    wrapper.readBoolean();
    this.priceCredits = wrapper.readInteger();
    this.priceActivityPoints = wrapper.readInteger();
    this.priceActivityPointType = wrapper.readInteger();
    this.vip = wrapper.readBoolean();
    this.months = wrapper.readInteger();
    this.extraDays = wrapper.readInteger();
    this.isGiftable = wrapper.readBoolean();
    this.daysLeftAfterPurchase = wrapper.readInteger();
    this.year = wrapper.readInteger();
    this.month = wrapper.readInteger();
    this.day = wrapper.readInteger();
  }
};
