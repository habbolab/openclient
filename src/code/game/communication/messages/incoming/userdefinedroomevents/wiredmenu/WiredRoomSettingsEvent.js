var WiredRoomSettingsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredRoomSettingsEvent");
  }
  constructor(e) {
    super(e, WiredRoomSettingsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
