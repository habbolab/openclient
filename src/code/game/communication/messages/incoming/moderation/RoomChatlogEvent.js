var RoomChatlogEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomChatlogEvent");
  }
  constructor(e) {
    super(e, RoomChatlogMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
