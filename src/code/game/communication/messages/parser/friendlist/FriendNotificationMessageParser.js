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
  parse(wrapper) {
    this._avatarId = wrapper.readString();
    this._typeCode = wrapper.readInteger();
    this._message = wrapper.readString();
    return true;
  }
};
