var ExtraInfoItemData = class {
  constructor(type, text = "") {
    this._type = type;
    this._text = text;
  }
  static {
    __name(this, "ExtraInfoItemData");
  }
  static TYPE_PROMO = 0;
  static TYPE_BUNDLES_INFO_SCREEN = 1;
  static TYPE_DISCOUNT_VALUE = 2;
  static TYPE_BONUS_BADGE = 3;
  static TYPE_BONUS_ACHIEVEMENT = 4;
  static TYPE_RESET_MESSAGE = 5;
  _text = "";
  _quantity = 0;
  _activityPointType = 0;
  _discountPriceCredits = 0;
  _discountPriceActivityPoints = 0;
  _priceCredits = 0;
  _priceActivityPoints = 0;
  _priceSilver = 0;
  _badgeCode = "";
  _achievementCode = "";
  set text(text) {
    this._text = text;
  }
  set quantity(quantity) {
    this._quantity = quantity;
  }
  set activityPointType(activityPointType) {
    this._activityPointType = activityPointType;
  }
  set discountPriceCredits(discountPriceCredits) {
    this._discountPriceCredits = discountPriceCredits;
  }
  set discountPriceActivityPoints(discountPriceActivityPoints) {
    this._discountPriceActivityPoints = discountPriceActivityPoints;
  }
  set priceCredits(priceCredits) {
    this._priceCredits = priceCredits;
  }
  set priceActivityPoints(priceActivityPoints) {
    this._priceActivityPoints = priceActivityPoints;
  }
  set priceSilver(priceSilver) {
    this._priceSilver = priceSilver;
  }
  set badgeCode(badgeCode) {
    this._badgeCode = badgeCode;
  }
  set achievementCode(achievementCode) {
    this._achievementCode = achievementCode;
  }
  get type() {
    return this._type;
  }
  get text() {
    return this._text;
  }
  get quantity() {
    return this._quantity;
  }
  get priceCredits() {
    return this._priceCredits;
  }
  get priceActivityPoints() {
    return this._priceActivityPoints;
  }
  get activityPointType() {
    return this._activityPointType;
  }
  get priceSilver() {
    return this._priceSilver;
  }
  get badgeCode() {
    return this._badgeCode;
  }
  get achievementCode() {
    return this._achievementCode;
  }
  get discountPriceCredits() {
    return this._discountPriceCredits;
  }
  get discountPriceActivityPoints() {
    return this._discountPriceActivityPoints;
  }
};
