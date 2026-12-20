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
  parse(wrapper) {
    this._isWallItem = wrapper.readBoolean();
    this._furniTypeName = wrapper.readString();
    this._buyout = wrapper.readBoolean();
    this._priceInCredits = wrapper.readInteger();
    this._priceInActivityPoints = wrapper.readInteger();
    this._activityPointType = wrapper.readInteger();
    return true;
  }
};
