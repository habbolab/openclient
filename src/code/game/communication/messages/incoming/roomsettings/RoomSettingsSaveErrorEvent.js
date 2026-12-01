var RoomSettingsSaveErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomSettingsSaveErrorEvent");
  }
  constructor(e) {
    super(e, RoomSettingsSaveErrorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
