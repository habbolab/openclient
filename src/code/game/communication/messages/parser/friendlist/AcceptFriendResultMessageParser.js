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
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._failures.push(new AcceptFriendFailureData(wrapper));
    return true;
  }
};
