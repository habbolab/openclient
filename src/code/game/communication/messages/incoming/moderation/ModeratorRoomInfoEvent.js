var ModeratorRoomInfoEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ModeratorRoomInfoEvent");
  }
  constructor(callback) {
    super(callback, ModeratorRoomInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
