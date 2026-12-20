var RoomQueueStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomQueueStatusMessageEvent");
  }
  constructor(callback) {
    super(callback, RoomQueueStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
