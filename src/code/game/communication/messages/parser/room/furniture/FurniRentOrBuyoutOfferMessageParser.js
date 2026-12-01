var FurniRentOrBuyoutOfferMessageParser = class {
  static {
    __name(this, "FurniRentOrBuyoutOfferMessageParser");
  }
  _isWallItem = false;
  _furniTypeName = "";
  _buyout = false;
  _priceInCredits = 0;
  _priceInActivityPoints = 0;
  _activityPointType = 0;
  get isWallItem() {
    return this._isWallItem;
  }
  get furniTypeName() {
    return this._furniTypeName;
  }
  get buyout() {
    return this._buyout;
  }
  get priceInCredits() {
    return this._priceInCredits;
  }
  get priceInActivityPoints() {
    return this._priceInActivityPoints;
  }
  get activityPointType() {
    return this._activityPointType;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._isWallItem = e.readBoolean();
    this._furniTypeName = e.readString();
    this._buyout = e.readBoolean();
    this._priceInCredits = e.readInteger();
    this._priceInActivityPoints = e.readInteger();
    this._activityPointType = e.readInteger();
    return true;
  }
};
