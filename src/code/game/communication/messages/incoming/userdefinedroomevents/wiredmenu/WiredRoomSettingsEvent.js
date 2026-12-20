var WiredRoomSettingsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredRoomSettingsEvent");
  }
  constructor(callback) {
    super(callback, WiredRoomSettingsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
