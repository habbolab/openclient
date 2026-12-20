var BadgeAndPointLimit = class {
  static {
    __name(this, "BadgeAndPointLimit");
  }
  _badgeId;
  _limit;
  constructor(achievementName, wrapper) {
    this._badgeId = `ACH_${achievementName}${wrapper.readInteger()}`;
    this._limit = wrapper.readInteger();
  }
  get badgeId() {
    return this._badgeId;
  }
  get limit() {
    return this._limit;
  }
};
