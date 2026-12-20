var TargetedOfferData = class {
  static {
    __name(this, "TargetedOfferData");
  }
  id = 0;
  identifier = "";
  type = 0;
  title = "";
  description = "";
  imageUrl = "";
  iconImageUrl = "";
  productCode = "";
  purchaseLimit = 0;
  expirationTime = 0;
  priceInCredits = 0;
  priceInActivityPoints = 0;
  activityPointType = 0;
  subProductCodes = [];
  trackingState = 0;
  constructor(targetedOfferData = null) {
    if (targetedOfferData != null) {
      this.id = targetedOfferData.id;
      this.identifier = targetedOfferData.identifier;
      this.type = targetedOfferData.type;
      this.title = targetedOfferData.title;
      this.description = targetedOfferData.description;
      this.imageUrl = targetedOfferData.imageUrl;
      this.iconImageUrl = targetedOfferData.iconImageUrl;
      this.productCode = targetedOfferData.productCode;
      this.purchaseLimit = targetedOfferData.purchaseLimit;
      this.expirationTime = targetedOfferData.expirationTime;
      this.priceInCredits = targetedOfferData.priceInCredits;
      this.priceInActivityPoints = targetedOfferData.priceInActivityPoints;
      this.activityPointType = targetedOfferData.activityPointType;
      this.subProductCodes = targetedOfferData.subProductCodes;
      this.trackingState = targetedOfferData.trackingState;
    }
  }
  parse(wrapper) {
    this.trackingState = wrapper.readInteger();
    this.id = wrapper.readInteger();
    this.identifier = wrapper.readString();
    this.productCode = wrapper.readString();
    this.priceInCredits = wrapper.readInteger();
    this.priceInActivityPoints = wrapper.readInteger();
    this.activityPointType = wrapper.readInteger();
    this.purchaseLimit = wrapper.readInteger();
    let expirationSeconds = wrapper.readInteger();
    this.expirationTime = expirationSeconds > 0 ? expirationSeconds * 1e3 + getTimer() : 0;
    this.title = wrapper.readString();
    this.description = wrapper.readString();
    this.imageUrl = wrapper.readString();
    this.iconImageUrl = wrapper.readString();
    this.type = wrapper.readInteger();
    this.subProductCodes = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.subProductCodes.push(wrapper.readString());
    return this;
  }
  purchased(amount) {
    this.purchaseLimit -= amount;
  }
};
