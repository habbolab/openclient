var FriendFurniOtherLockConfirmedMessageParser = class {
  static {
    __name(this, "FriendFurniOtherLockConfirmedMessageParser");
  }
  _stuffId = -1;
  get stuffId() {
    return this._stuffId;
  }
  flush() {
    this._stuffId = -1;
    return true;
  }
  parse(wrapper) {
    this._stuffId = wrapper.readInteger();
    return true;
  }
};
