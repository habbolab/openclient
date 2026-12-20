var BadgeAndPointLimit = class {
  static {
    __name(this, "BadgeAndPointLimit");
  }
  _badgeId;
  _limit;
  constructor(e, wrapper) {
    this._badgeId = `ACH_${e}${wrapper.readInteger()}`;
    this._limit = wrapper.readInteger();
  }
  get badgeId() {
    return this._badgeId;
  }
  get limit() {
    return this._limit;
  }
};
