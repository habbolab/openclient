var InventoryPurse = class {
  static {
    __name(this, "Purse");
  }
  _isExpiring = false;
  _isCitizenshipVipExpiring = false;
  _clubDays = 0;
  _clubPeriods = 0;
  _clubPastPeriods = 0;
  _clubHasEverBeenMember = false;
  _isVIP = false;
  _minutesUntilExpiration = 0;
  _minutesSinceLastModified = -1;
  _lastUpdated = 0;
  get clubDays() {
    return this._clubDays;
  }
  set clubDays(clubDays) {
    this._lastUpdated = getTimer();
    this._clubDays = Math.max(0, clubDays);
  }
  get clubPeriods() {
    return this._clubPeriods;
  }
  set clubPeriods(clubPeriods) {
    this._lastUpdated = getTimer();
    this._clubPeriods = Math.max(0, clubPeriods);
  }
  get clubPastPeriods() {
    return this._clubPastPeriods;
  }
  set clubPastPeriods(clubPastPeriods) {
    this._lastUpdated = getTimer();
    this._clubPastPeriods = Math.max(0, clubPastPeriods);
  }
  get clubHasEverBeenMember() {
    return this._clubHasEverBeenMember;
  }
  set clubHasEverBeenMember(clubHasEverBeenMember) {
    this._lastUpdated = getTimer();
    this._clubHasEverBeenMember = clubHasEverBeenMember;
  }
  get isVIP() {
    return this._isVIP;
  }
  set isVIP(isVIP) {
    this._lastUpdated = getTimer();
    this._isVIP = isVIP;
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
  get clubIsExpiring() {
    return this._isExpiring;
  }
  set clubIsExpiring(isExpiring) {
    this._isExpiring = isExpiring;
  }
  get citizenshipVipIsExpiring() {
    return this._isCitizenshipVipExpiring;
  }
  set citizenshipVipIsExpiring(isCitizenshipVipExpiring) {
    this._isCitizenshipVipExpiring = isCitizenshipVipExpiring;
  }
  get minutesSinceLastModified() {
    return this._minutesSinceLastModified;
  }
  set minutesSinceLastModified(minutesSinceLastModified) {
    this._lastUpdated = getTimer();
    this._minutesSinceLastModified = minutesSinceLastModified;
  }
};
