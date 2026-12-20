var GetCommunityGoalHallOfFameMessageComposer = class {
  static {
    __name(this, "GetCommunityGoalHallOfFameMessageComposer");
  }
  _data = [];
  constructor(goalCode) {
    this._data.push(goalCode);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
