var HabboSearchResultMessageParser = class {
  static {
    __name(this, "HabboSearchResultMessageParser");
  }
  _friends = [];
  _others_ = [];
  get friends() {
    return this._friends;
  }
  get others() {
    return this._others_;
  }
  flush() {
    this._friends = [];
    this._others_ = [];
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    for (let a = 0; a < t; a++) this._friends.push(new HabboSearchResultData(e));
    let r = e.readInteger();
    for (let a = 0; a < r; a++) this._others_.push(new HabboSearchResultData(e));
    return true;
  }
};
