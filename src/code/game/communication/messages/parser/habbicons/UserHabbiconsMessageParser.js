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
  parse(e) {
    this._habbicons = [];
    this._recentHabbiconIds = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._habbicons.push(this._habbiconDataParser.parse(e));
    t = e.readInteger();
    for (let r = 0; r < t; r++) this._recentHabbiconIds.push(e.readInteger());
    return true;
  }
};
