var IgnoredUsersMessageParser = class {
  static {
    __name(this, "IgnoredUsersMessageParser");
  }
  _ignoredUsers = [];
  flush() {
    return true;
  }
  parse(e) {
    this._ignoredUsers = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._ignoredUsers.push(e.readInteger());
    return true;
  }
  get ignoredUsers() {
    return this._ignoredUsers.slice();
  }
};
