var AchievementMessageParser = class {
  static {
    __name(this, "AchievementMessageParser");
  }
  _achievement = null;
  flush() {
    this._achievement = null;
    return true;
  }
  parse(wrapper) {
    this._achievement = new AchievementData(wrapper);
    return true;
  }
  get achievement() {
    return this._achievement;
  }
};
