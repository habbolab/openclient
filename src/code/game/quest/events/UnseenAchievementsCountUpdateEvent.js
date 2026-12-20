var UnseenAchievementsCountUpdateEvent = class UnseenAchievementsCountUpdateEvent extends FlashEvent {
  constructor(count, r = false, a = false) {
    super(UnseenAchievementsCountUpdateEvent.TYPE, r, a);
    this._count = count;
  }
  static {
    __name(this, "UnseenAchievementsCountUpdateEvent");
  }
  static TYPE = "qe_uacue";
  get count() {
    return this._count;
  }
  clone() {
    return new UnseenAchievementsCountUpdateEvent(this._count, this.bubbles, this.cancelable);
  }
};
