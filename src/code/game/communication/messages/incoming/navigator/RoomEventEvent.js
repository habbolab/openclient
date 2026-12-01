var RoomEventEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomEventEvent");
  }
  constructor(e) {
    super(e, RoomEventMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
