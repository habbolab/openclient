var RoomEntryInfoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomEntryInfoMessageEvent");
  }
  constructor(callback) {
    super(callback, RoomEntryInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
