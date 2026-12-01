var RoomSettingsErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomSettingsErrorEvent");
  }
  constructor(e) {
    super(e, RoomSettingsErrorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
