var Purse = class {
  static {
    __name(this, "Purse");
  }
  _credits = 0;
  _activityPoints = new Map();
  _clubDays = 0;
  _clubPeriods = 0;
  _isVIP = false;
  _pastClubDays = 0;
  _pastVipDays = 0;
  _isExpiring = false;
  _minutesUntilExpiration = 0;
  _minutesSinceLastModified = 0;
  _lastUpdated = 0;
  _emeraldBalance = 0;
  _silverBalance = 0;
  get credits() {
    return this._credits;
  }
  set credits(e) {
    this._lastUpdated = getTimer();
    this._credits = e;
  }
  get clubDays() {
    return this._clubDays;
  }
  set clubDays(e) {
    this._lastUpdated = getTimer();
    this._clubDays = e;
  }
  get clubPeriods() {
    return this._clubPeriods;
  }
  set clubPeriods(e) {
    this._lastUpdated = getTimer();
    this._clubPeriods = e;
  }
  get hasClubLeft() {
    return this._clubDays > 0 || this._clubPeriods > 0;
  }
  get isVIP() {
    return this._isVIP;
  }
  set isVIP(e) {
    this._isVIP = e;
  }
  get isExpiring() {
    return this._isExpiring;
  }
  set isExpiring(e) {
    this._isExpiring = e;
  }
  get pastClubDays() {
    return this._pastClubDays;
  }
  set pastClubDays(e) {
    this._lastUpdated = getTimer();
    this._pastClubDays = e;
  }
  get pastVipDays() {
    return this._pastVipDays;
  }
  set pastVipDays(e) {
    this._lastUpdated = getTimer();
    this._pastVipDays = e;
  }
  get activityPoints() {
    return this._activityPoints;
  }
  set activityPoints(e) {
    this._lastUpdated = getTimer();
    this._activityPoints = e;
  }
  getActivityPointsForType(e) {
    return this._activityPoints.get(e) ?? 0;
  }
  get minutesUntilExpiration() {
    let e = Math.floor((getTimer() - this._lastUpdated) / 6e4);
    let t = this._minutesUntilExpiration - e;
    return t > 0 ? t : 0;
  }
  set minutesUntilExpiration(e) {
    this._lastUpdated = getTimer();
    this._minutesUntilExpiration = e;
  }
  get minutesSinceLastModified() {
    return this._minutesSinceLastModified;
  }
  set minutesSinceLastModified(e) {
    this._lastUpdated = getTimer();
    this._minutesSinceLastModified = e;
  }
  get lastUpdated() {
    return this._lastUpdated;
  }
  get emeraldBalance() {
    return this._emeraldBalance;
  }
  set emeraldBalance(e) {
    this._emeraldBalance = e;
  }
  get silverBalance() {
    return this._silverBalance;
  }
  set silverBalance(e) {
    this._silverBalance = e;
  }
};
