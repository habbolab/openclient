var RoomChatlogEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomChatlogEvent");
  }
  constructor(callback) {
    super(callback, RoomChatlogMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
