var GuideSessionInvitedToGuideRoomMessageParser = class {
  static {
    __name(this, "GuideSessionInvitedToGuideRoomMessageParser");
  }
  _roomId = 0;
  _roomName = "";
  flush() {
    return true;
  }
  parse(wrapper) {
    this._roomId = wrapper.readInteger();
    this._roomName = wrapper.readString();
    return true;
  }
  getRoomId() {
    return this._roomId;
  }
  getRoomName() {
    return this._roomName;
  }
};
