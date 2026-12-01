var RoomMessageNotificationMessageParser = class {
  static {
    __name(this, "RoomMessageNotificationMessageParser");
  }
  _roomId = -1;
  _roomName = "";
  _messageCount = 0;
  get roomId() {
    return this._roomId;
  }
  get roomName() {
    return this._roomName;
  }
  get messageCount() {
    return this._messageCount;
  }
  flush() {
    this._roomId = -1;
    this._roomName = "";
    this._messageCount = 0;
    return true;
  }
  parse(e) {
    this._roomId = e.readInteger();
    this._roomName = e.readString();
    this._messageCount = e.readInteger();
    return true;
  }
};
