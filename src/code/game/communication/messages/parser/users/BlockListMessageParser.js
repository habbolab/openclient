var BlockListMessageParser = class {
  static {
    __name(this, "BlockListMessageParser");
  }
  _blockedUserIds = [];
  flush() {
    return true;
  }
  parse(e) {
    this._blockedUserIds = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._blockedUserIds.push(e.readInteger());
    return true;
  }
  get blockedUsers() {
    return this._blockedUserIds.slice();
  }
};
