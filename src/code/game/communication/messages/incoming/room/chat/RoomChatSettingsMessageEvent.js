var RoomChatSettingsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomChatSettingsMessageEvent");
  }
  constructor(callback) {
    super(callback, RoomChatSettingsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
