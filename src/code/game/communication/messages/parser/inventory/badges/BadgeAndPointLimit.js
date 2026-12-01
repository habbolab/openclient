var BadgeAndPointLimit = class {
  static {
    __name(this, "BadgeAndPointLimit");
  }
  _badgeId;
  _limit;
  constructor(e, t) {
    this._badgeId = `ACH_${e}${t.readInteger()}`;
    this._limit = t.readInteger();
  }
  get badgeId() {
    return this._badgeId;
  }
  get limit() {
    return this._limit;
  }
};
