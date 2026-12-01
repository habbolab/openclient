var RoomEntryTileMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomEntryTileMessageEvent");
  }
  constructor(e) {
    super(e, RoomEntryTileMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
