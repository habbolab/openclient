var RoomEntryTileMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomEntryTileMessageEvent");
  }
  constructor(callback) {
    super(callback, RoomEntryTileMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
