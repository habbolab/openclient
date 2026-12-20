var BlockListMessageParser = class {
  static {
    __name(this, "BlockListMessageParser");
  }
  _blockedUserIds = [];
  flush() {
    return true;
  }
  parse(wrapper) {
    this._blockedUserIds = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._blockedUserIds.push(wrapper.readInteger());
    return true;
  }
  get blockedUsers() {
    return this._blockedUserIds.slice();
  }
};
