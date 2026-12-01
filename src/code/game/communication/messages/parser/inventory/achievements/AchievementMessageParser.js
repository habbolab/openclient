var AchievementMessageParser = class {
  static {
    __name(this, "AchievementMessageParser");
  }
  _achievement = null;
  flush() {
    this._achievement = null;
    return true;
  }
  parse(e) {
    this._achievement = new AchievementData(e);
    return true;
  }
  get achievement() {
    return this._achievement;
  }
};
