var HabboAchievementNotificationMessageParser = class {
  static {
    __name(this, "HabboAchievementNotificationMessageParser");
  }
  _data = null;
  get data() {
    return this._data;
  }
  flush() {
    this._data = null;
    return true;
  }
  parse(e) {
    this._data = new AchievementLevelUpData(e);
    return true;
  }
};
