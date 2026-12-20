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
  constructor(wrapper) {
    this.offerId = wrapper.readInteger();
    this.localizationId = wrapper.readString();
    this.priceInCredits = wrapper.readInteger();
    this.priceInActivityPoints = wrapper.readInteger();
    this.activityPointType = wrapper.readInteger();
  }
};
