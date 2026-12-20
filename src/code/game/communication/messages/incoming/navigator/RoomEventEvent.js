var RoomEventEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomEventEvent");
  }
  constructor(callback) {
    super(callback, RoomEventMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
