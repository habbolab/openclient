var WiredAchievementsUpdatedEvent = class extends FlashEvent {
  static {
    __name(this, "WiredAchievementsUpdatedEvent");
  }
  static WIRED_ACHIEVEMENTS_UPDATED = "WIRED_ACHIEVEMENTS_UPDATED";
  _achievements;
  constructor(type, achievements, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this._achievements = achievements;
  }
  get achievements() {
    return this._achievements;
  }
};
