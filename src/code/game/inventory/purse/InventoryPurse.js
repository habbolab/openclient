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
  set clubDays(e) {
    this._lastUpdated = getTimer();
    this._clubDays = Math.max(0, e);
  }
  get clubPeriods() {
    return this._clubPeriods;
  }
  set clubPeriods(e) {
    this._lastUpdated = getTimer();
    this._clubPeriods = Math.max(0, e);
  }
  get clubPastPeriods() {
    return this._clubPastPeriods;
  }
  set clubPastPeriods(e) {
    this._lastUpdated = getTimer();
    this._clubPastPeriods = Math.max(0, e);
  }
  get clubHasEverBeenMember() {
    return this._clubHasEverBeenMember;
  }
  set clubHasEverBeenMember(e) {
    this._lastUpdated = getTimer();
    this._clubHasEverBeenMember = e;
  }
  get isVIP() {
    return this._isVIP;
  }
  set isVIP(e) {
    this._lastUpdated = getTimer();
    this._isVIP = e;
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
  get clubIsExpiring() {
    return this._isExpiring;
  }
  set clubIsExpiring(e) {
    this._isExpiring = e;
  }
  get citizenshipVipIsExpiring() {
    return this._isCitizenshipVipExpiring;
  }
  set citizenshipVipIsExpiring(e) {
    this._isCitizenshipVipExpiring = e;
  }
  get minutesSinceLastModified() {
    return this._minutesSinceLastModified;
  }
  set minutesSinceLastModified(e) {
    this._lastUpdated = getTimer();
    this._minutesSinceLastModified = e;
  }
};
