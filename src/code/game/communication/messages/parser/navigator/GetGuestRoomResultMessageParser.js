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
  parse(e) {
    this._enterRoom = e.readBoolean();
    this._data = new GuestRoomData(e);
    this._roomForward = e.readBoolean();
    this._staffPick = e.readBoolean();
    this._isGroupMember = e.readBoolean();
    let t = e.readBoolean();
    this._roomModerationSettings = new RoomModerationSettings(e);
    this._data.allInRoomMuted = t;
    this._data.canMute = e.readBoolean();
    this._chatSettings = RoomChatSettings.fromFloodSensitivity(e.readInteger());
    this._openingConnection = e.readBoolean();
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
