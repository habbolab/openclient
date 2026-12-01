var GetResolutionAchievementsMessageComposer = class {
  static {
    __name(this, "GetResolutionAchievementsMessageComposer");
  }
  _data = [];
  constructor(e, t = 0) {
    this._data.push(e);
    this._data.push(t);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
