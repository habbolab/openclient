var ExtraInfoItemData = class {
  constructor(e, t = "") {
    this._type = e;
    this._text = t;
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
  set text(e) {
    this._text = e;
  }
  set quantity(e) {
    this._quantity = e;
  }
  set activityPointType(e) {
    this._activityPointType = e;
  }
  set discountPriceCredits(e) {
    this._discountPriceCredits = e;
  }
  set discountPriceActivityPoints(e) {
    this._discountPriceActivityPoints = e;
  }
  set priceCredits(e) {
    this._priceCredits = e;
  }
  set priceActivityPoints(e) {
    this._priceActivityPoints = e;
  }
  set priceSilver(e) {
    this._priceSilver = e;
  }
  set badgeCode(e) {
    this._badgeCode = e;
  }
  set achievementCode(e) {
    this._achievementCode = e;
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
