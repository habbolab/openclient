var GetGuestRoomResultMessageParser = class {
  static {
    __name(this, "GetGuestRoomResultMessageParser");
  }
  _enterRoom = false;
  _roomForward = false;
  _staffPick = false;
  _data = null;
  _isGroupMember = false;
  _roomModerationSettings = null;
  _chatSettings = null;
  _openingConnection = false;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._enterRoom = wrapper.readBoolean();
    this._data = new GuestRoomData(wrapper);
    this._roomForward = wrapper.readBoolean();
    this._staffPick = wrapper.readBoolean();
    this._isGroupMember = wrapper.readBoolean();
    let allInRoomMuted = wrapper.readBoolean();
    this._roomModerationSettings = new RoomModerationSettings(wrapper);
    this._data.allInRoomMuted = allInRoomMuted;
    this._data.canMute = wrapper.readBoolean();
    this._chatSettings = RoomChatSettings.fromFloodSensitivity(wrapper.readInteger());
    this._openingConnection = wrapper.readBoolean();
    return true;
  }
  dispose() {
    this._roomModerationSettings = null;
  }
  get disposed() {
    return this._roomModerationSettings == null;
  }
  get enterRoom() {
    return this._enterRoom;
  }
  get data() {
    return this._data;
  }
  get roomForward() {
    return this._roomForward;
  }
  get staffPick() {
    return this._staffPick;
  }
  get isGroupMember() {
    return this._isGroupMember;
  }
  get roomModerationSettings() {
    return this._roomModerationSettings;
  }
  get openingConnection() {
    return this._openingConnection;
  }
  get chatSettings() {
    return this._chatSettings;
  }
};
