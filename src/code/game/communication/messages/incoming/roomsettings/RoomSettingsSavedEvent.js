var RoomSettingsSavedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomSettingsSavedEvent");
  }
  constructor(callback) {
    super(callback, RoomSettingsSavedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
