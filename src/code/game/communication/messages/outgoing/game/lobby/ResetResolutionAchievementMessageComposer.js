var ResetResolutionAchievementMessageComposer = class {
  static {
    __name(this, "ResetResolutionAchievementMessageComposer");
  }
  _data = [];
  constructor(stuffId) {
    this._data.push(stuffId);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
