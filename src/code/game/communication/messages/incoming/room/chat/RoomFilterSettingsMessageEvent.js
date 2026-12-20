var RoomFilterSettingsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomFilterSettingsMessageEvent");
  }
  constructor(callback) {
    super(callback, RoomFilterSettingsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
