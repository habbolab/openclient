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
  constructor(e = null) {
    if (e != null) {
      this.id = e.id;
      this.identifier = e.identifier;
      this.type = e.type;
      this.title = e.title;
      this.description = e.description;
      this.imageUrl = e.imageUrl;
      this.iconImageUrl = e.iconImageUrl;
      this.productCode = e.productCode;
      this.purchaseLimit = e.purchaseLimit;
      this.expirationTime = e.expirationTime;
      this.priceInCredits = e.priceInCredits;
      this.priceInActivityPoints = e.priceInActivityPoints;
      this.activityPointType = e.activityPointType;
      this.subProductCodes = e.subProductCodes;
      this.trackingState = e.trackingState;
    }
  }
  parse(e) {
    this.trackingState = e.readInteger();
    this.id = e.readInteger();
    this.identifier = e.readString();
    this.productCode = e.readString();
    this.priceInCredits = e.readInteger();
    this.priceInActivityPoints = e.readInteger();
    this.activityPointType = e.readInteger();
    this.purchaseLimit = e.readInteger();
    let t = e.readInteger();
    this.expirationTime = t > 0 ? t * 1e3 + getTimer() : 0;
    this.title = e.readString();
    this.description = e.readString();
    this.imageUrl = e.readString();
    this.iconImageUrl = e.readString();
    this.type = e.readInteger();
    this.subProductCodes = [];
    let r = e.readInteger();
    for (let a = 0; a < r; a++) this.subProductCodes.push(e.readString());
    return this;
  }
  purchased(e) {
    this.purchaseLimit -= e;
  }
};
