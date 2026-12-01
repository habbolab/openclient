var RoomQueueStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomQueueStatusMessageEvent");
  }
  constructor(e) {
    super(e, RoomQueueStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
