var RoomForwardMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomForwardMessageEvent");
  }
  constructor(e) {
    super(e, RoomForwardMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
