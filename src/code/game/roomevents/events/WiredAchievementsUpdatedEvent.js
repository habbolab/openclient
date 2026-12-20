var WiredAchievementsUpdatedEvent = class extends FlashEvent {
  static {
    __name(this, "WiredAchievementsUpdatedEvent");
  }
  static WIRED_ACHIEVEMENTS_UPDATED = "WIRED_ACHIEVEMENTS_UPDATED";
  _achievements;
  constructor(e, achievements, r = false, a = false) {
    super(e, r, a);
    this._achievements = achievements;
  }
  get achievements() {
    return this._achievements;
  }
};
