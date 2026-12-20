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
  set credits(credits) {
    this._lastUpdated = getTimer();
    this._credits = credits;
  }
  get clubDays() {
    return this._clubDays;
  }
  set clubDays(clubDays) {
    this._lastUpdated = getTimer();
    this._clubDays = clubDays;
  }
  get clubPeriods() {
    return this._clubPeriods;
  }
  set clubPeriods(clubPeriods) {
    this._lastUpdated = getTimer();
    this._clubPeriods = clubPeriods;
  }
  get hasClubLeft() {
    return this._clubDays > 0 || this._clubPeriods > 0;
  }
  get isVIP() {
    return this._isVIP;
  }
  set isVIP(isVIP) {
    this._isVIP = isVIP;
  }
  get isExpiring() {
    return this._isExpiring;
  }
  set isExpiring(isExpiring) {
    this._isExpiring = isExpiring;
  }
  get pastClubDays() {
    return this._pastClubDays;
  }
  set pastClubDays(pastClubDays) {
    this._lastUpdated = getTimer();
    this._pastClubDays = pastClubDays;
  }
  get pastVipDays() {
    return this._pastVipDays;
  }
  set pastVipDays(pastVipDays) {
    this._lastUpdated = getTimer();
    this._pastVipDays = pastVipDays;
  }
  get activityPoints() {
    return this._activityPoints;
  }
  set activityPoints(activityPoints) {
    this._lastUpdated = getTimer();
    this._activityPoints = activityPoints;
  }
  getActivityPointsForType(activityPointType) {
    return this._activityPoints.get(activityPointType) ?? 0;
  }
  get minutesUntilExpiration() {
    let minutesPassed = Math.floor((getTimer() - this._lastUpdated) / 6e4);
    let minutesLeft = this._minutesUntilExpiration - minutesPassed;
    return minutesLeft > 0 ? minutesLeft : 0;
  }
  set minutesUntilExpiration(minutesUntilExpiration) {
    this._lastUpdated = getTimer();
    this._minutesUntilExpiration = minutesUntilExpiration;
  }
  get minutesSinceLastModified() {
    return this._minutesSinceLastModified;
  }
  set minutesSinceLastModified(minutesSinceLastModified) {
    this._lastUpdated = getTimer();
    this._minutesSinceLastModified = minutesSinceLastModified;
  }
  get lastUpdated() {
    return this._lastUpdated;
  }
  get emeraldBalance() {
    return this._emeraldBalance;
  }
  set emeraldBalance(emeraldBalance) {
    this._emeraldBalance = emeraldBalance;
  }
  get silverBalance() {
    return this._silverBalance;
  }
  set silverBalance(silverBalance) {
    this._silverBalance = silverBalance;
  }
};
