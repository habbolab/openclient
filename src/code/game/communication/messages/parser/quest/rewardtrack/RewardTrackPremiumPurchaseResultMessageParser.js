var RewardTrackPremiumPurchaseResultMessageParser = class {
  static {
    __name(this, "RewardTrackPremiumPurchaseResultMessageParser");
  }
  static SUCCESS = 0;
  static DISABLED = 1;
  static TRACK_NOT_FOUND = 2;
  static TRACK_NOT_ACTIVE = 3;
  static ALREADY_PREMIUM = 4;
  static NOT_ENOUGH_CREDITS = 5;
  static NOT_ENOUGH_ACTIVITY_POINTS = 6;
  static PRICE_CHANGED = 7;
  static NOT_FOR_SALE = 8;
  static FAILED = 9;
  _trackId = null;
  _resultCode = 0;
  _points = 0;
  flush() {
    this._trackId = null;
    this._resultCode = 0;
    this._points = 0;
    return true;
  }
  parse(e) {
    this._trackId = e.readString();
    this._resultCode = e.readInteger();
    this._points = e.readInteger();
    return true;
  }
  get trackId() {
    return this._trackId;
  }
  get resultCode() {
    return this._resultCode;
  }
  get points() {
    return this._points;
  }
};
