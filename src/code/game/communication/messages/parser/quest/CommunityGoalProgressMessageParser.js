var CommunityGoalProgressMessageParser = class {
  static {
    __name(this, "CommunityGoalProgressMessageParser");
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
    this._data = new CommunityGoalData(wrapper);
    return true;
  }
};
