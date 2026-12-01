var RoomSettingsDataEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomSettingsDataEvent");
  }
  constructor(e) {
    super(e, RoomSettingsDataMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
