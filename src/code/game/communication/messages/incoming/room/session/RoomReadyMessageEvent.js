var RoomReadyMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomReadyMessageEvent");
  }
  constructor(callback) {
    super(callback, RoomReadyMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
