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
  parse(e) {
    this._senderId = e.readInteger();
    this._messageText = e.readString();
    return true;
  }
};
