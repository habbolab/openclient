var ModeratorRoomInfoEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ModeratorRoomInfoEvent");
  }
  constructor(e) {
    super(e, ModeratorRoomInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
