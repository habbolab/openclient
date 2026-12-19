var _i4f1489e8d1cb92 = class extends FlashEvent {
  static {
    __name(this, "_i4f1489e8d1cb92");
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
