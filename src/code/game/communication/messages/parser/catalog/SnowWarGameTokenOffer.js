var SnowWarGameTokenOffer = class {
  static {
    __name(this, "SnowWarGameTokenOffer");
  }
  offerId;
  localizationId;
  priceInCredits;
  priceInActivityPoints;
  activityPointType;
  clubLevel = 0;
  giftable = false;
  constructor(e) {
    this.offerId = e.readInteger();
    this.localizationId = e.readString();
    this.priceInCredits = e.readInteger();
    this.priceInActivityPoints = e.readInteger();
    this.activityPointType = e.readInteger();
  }
};
