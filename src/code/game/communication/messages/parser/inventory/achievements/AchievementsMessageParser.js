var AchievementsMessageParser = class {
  static {
    __name(this, "AchievementsMessageParser");
  }
  _achievements = [];
  _defaultCategory = "";
  flush() {
    this._achievements = [];
    return true;
  }
  parse(wrapper) {
    this._achievements = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._achievements.push(new AchievementData(wrapper));
    this._defaultCategory = wrapper.readString();
    return true;
  }
  get achievements() {
    return this._achievements;
  }
  get defaultCategory() {
    return this._defaultCategory;
  }
};
