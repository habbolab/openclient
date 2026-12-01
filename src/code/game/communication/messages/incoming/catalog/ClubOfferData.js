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
  constructor(e) {
    this.offerId = e.readInteger();
    this.productCode = e.readString();
    e.readBoolean();
    this.priceCredits = e.readInteger();
    this.priceActivityPoints = e.readInteger();
    this.priceActivityPointType = e.readInteger();
    this.vip = e.readBoolean();
    this.months = e.readInteger();
    this.extraDays = e.readInteger();
    this.isGiftable = e.readBoolean();
    this.daysLeftAfterPurchase = e.readInteger();
    this.year = e.readInteger();
    this.month = e.readInteger();
    this.day = e.readInteger();
  }
};
