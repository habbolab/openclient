var RoomChatSettingsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomChatSettingsMessageEvent");
  }
  constructor(e) {
    super(e, RoomChatSettingsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
