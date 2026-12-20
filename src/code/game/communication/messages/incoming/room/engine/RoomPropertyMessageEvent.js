var RoomPropertyMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomPropertyMessageEvent");
  }
  constructor(callback) {
    super(callback, RoomPropertyMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
