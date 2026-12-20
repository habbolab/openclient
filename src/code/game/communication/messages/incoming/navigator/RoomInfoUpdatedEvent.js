var RoomInfoUpdatedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomInfoUpdatedEvent");
  }
  constructor(callback) {
    super(callback, RoomInfoUpdatedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
