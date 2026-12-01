var FriendNotificationMessageParser = class {
  static {
    __name(this, "FriendNotificationMessageParser");
  }
  _typeCode = -1;
  _avatarId = "";
  _message = "";
  get typeCode() {
    return this._typeCode;
  }
  get avatarId() {
    return this._avatarId;
  }
  get message() {
    return this._message;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._avatarId = e.readString();
    this._typeCode = e.readInteger();
    this._message = e.readString();
    return true;
  }
};
