var RoomInfoUpdatedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomInfoUpdatedEvent");
  }
  constructor(e) {
    super(e, RoomInfoUpdatedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
