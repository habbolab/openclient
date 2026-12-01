var RoomEntryInfoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomEntryInfoMessageEvent");
  }
  constructor(e) {
    super(e, RoomEntryInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
