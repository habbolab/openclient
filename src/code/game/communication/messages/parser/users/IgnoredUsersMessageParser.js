var IgnoredUsersMessageParser = class {
  static {
    __name(this, "IgnoredUsersMessageParser");
  }
  _ignoredUsers = [];
  flush() {
    return true;
  }
  parse(wrapper) {
    this._ignoredUsers = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._ignoredUsers.push(wrapper.readInteger());
    return true;
  }
  get ignoredUsers() {
    return this._ignoredUsers.slice();
  }
};
