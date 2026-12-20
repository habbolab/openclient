var RoomInviteMessageParser = class {
  static {
    __name(this, "RoomInviteMessageParser");
  }
  _senderId = 0;
  _messageText = "";
  get senderId() {
    return this._senderId;
  }
  get messageText() {
    return this._messageText;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._senderId = wrapper.readInteger();
    this._messageText = wrapper.readString();
    return true;
  }
};
