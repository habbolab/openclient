var GuideSessionInvitedToGuideRoomMessageParser = class {
  static {
    __name(this, "GuideSessionInvitedToGuideRoomMessageParser");
  }
  _roomId = 0;
  _roomName = "";
  flush() {
    return true;
  }
  parse(e) {
    this._roomId = e.readInteger();
    this._roomName = e.readString();
    return true;
  }
  getRoomId() {
    return this._roomId;
  }
  getRoomName() {
    return this._roomName;
  }
};
