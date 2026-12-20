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
  parse(wrapper) {
    this._data = new AchievementLevelUpData(wrapper);
    return true;
  }
};
