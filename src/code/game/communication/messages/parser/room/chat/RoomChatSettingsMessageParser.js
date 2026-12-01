var RoomChatSettingsMessageParser = class {
  static {
    __name(this, "RoomChatSettingsMessageParser");
  }
  _chatSettings = null;
  flush() {
    this._chatSettings = null;
    return true;
  }
  parse(e) {
    this._chatSettings = RoomChatSettings.fromFloodSensitivity(e.readInteger());
    return true;
  }
  get chatSettings() {
    return this._chatSettings;
  }
};
