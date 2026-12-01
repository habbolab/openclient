var AcceptFriendResultMessageParser = class {
  static {
    __name(this, "AcceptFriendResultMessageParser");
  }
  _failures = [];
  get failures() {
    return this._failures;
  }
  flush() {
    this._failures = [];
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._failures.push(new AcceptFriendFailureData(e));
    return true;
  }
};
