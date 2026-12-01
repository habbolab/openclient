var RoomFilterSettingsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomFilterSettingsMessageEvent");
  }
  constructor(e) {
    super(e, RoomFilterSettingsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
