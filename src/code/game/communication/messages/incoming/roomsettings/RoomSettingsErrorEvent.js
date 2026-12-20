var RoomSettingsErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomSettingsErrorEvent");
  }
  constructor(callback) {
    super(callback, RoomSettingsErrorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
