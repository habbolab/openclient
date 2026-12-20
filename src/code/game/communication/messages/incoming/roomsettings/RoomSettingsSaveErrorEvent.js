var RoomSettingsSaveErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomSettingsSaveErrorEvent");
  }
  constructor(callback) {
    super(callback, RoomSettingsSaveErrorMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
