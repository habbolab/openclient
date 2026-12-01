var RoomSettingsSavedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomSettingsSavedEvent");
  }
  constructor(e) {
    super(e, RoomSettingsSavedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
