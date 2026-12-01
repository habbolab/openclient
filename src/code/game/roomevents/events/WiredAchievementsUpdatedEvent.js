var WiredAchievementsUpdatedEvent = class extends FlashEvent {
  static {
    __name(this, "WiredAchievementsUpdatedEvent");
  }
  static WIRED_ACHIEVEMENTS_UPDATED = "WIRED_ACHIEVEMENTS_UPDATED";
  _achievements;
  constructor(e, t, r = false, a = false) {
    super(e, r, a);
    this._achievements = t;
  }
  get achievements() {
    return this._achievements;
  }
};
