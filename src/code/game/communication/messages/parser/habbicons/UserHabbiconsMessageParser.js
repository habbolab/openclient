var UserHabbiconsMessageParser = class {
  static {
    __name(this, "UserHabbiconsMessageParser");
  }
  _habbicons = [];
  _recentHabbiconIds = [];
  _habbiconDataParser = new UserHabbiconDataParser();
  get habbicons() {
    return this._habbicons;
  }
  get recentHabbiconIds() {
    return this._recentHabbiconIds;
  }
  flush() {
    this._habbicons = [];
    this._recentHabbiconIds = [];
    return true;
  }
  parse(wrapper) {
    this._habbicons = [];
    this._recentHabbiconIds = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._habbicons.push(this._habbiconDataParser.parse(wrapper));
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._recentHabbiconIds.push(wrapper.readInteger());
    return true;
  }
};
