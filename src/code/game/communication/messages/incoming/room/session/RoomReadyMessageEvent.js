var RoomReadyMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomReadyMessageEvent");
  }
  constructor(e) {
    super(e, RoomReadyMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
