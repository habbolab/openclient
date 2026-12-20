var RoomForwardMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomForwardMessageEvent");
  }
  constructor(callback) {
    super(callback, RoomForwardMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
