var AchievementResolutionsMessageParser = class {
  static {
    __name(this, "AchievementResolutionsMessageParser");
  }
  _stuffId = -1;
  _achievements = [];
  _endTime = -1;
  flush() {
    this._stuffId = -1;
    for (let achievement of this._achievements) achievement.dispose();
    this._achievements = [];
    this._endTime = -1;
    return true;
  }
  parse(wrapper) {
    this._stuffId = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._achievements.push(new AchievementResolutionData(wrapper));
    this._endTime = wrapper.readInteger();
    return true;
  }
  get stuffId() {
    return this._stuffId;
  }
  get achievements() {
    return this._achievements;
  }
  get endTime() {
    return this._endTime;
  }
};
