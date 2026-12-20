var RoomSettingsDataEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomSettingsDataEvent");
  }
  constructor(callback) {
    super(callback, RoomSettingsDataMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
