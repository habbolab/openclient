var CommunityGoalHallOfFameMessageParser = class {
  static {
    __name(this, "CommunityGoalHallOfFameMessageParser");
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
    this._data = new CommunityGoalHallOfFame(e);
    return true;
  }
};
