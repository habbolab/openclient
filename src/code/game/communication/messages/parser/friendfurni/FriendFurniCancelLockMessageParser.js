var FriendFurniCancelLockMessageParser = class {
  static {
    __name(this, "FriendFurniCancelLockMessageParser");
  }
  _stuffId = -1;
  get stuffId() {
    return this._stuffId;
  }
  flush() {
    this._stuffId = -1;
    return true;
  }
  parse(e) {
    this._stuffId = e.readInteger();
    return true;
  }
};
