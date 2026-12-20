var GetResolutionAchievementsMessageComposer = class {
  static {
    __name(this, "GetResolutionAchievementsMessageComposer");
  }
  _data = [];
  constructor(stuffId, achievementId = 0) {
    this._data.push(stuffId);
    this._data.push(achievementId);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
