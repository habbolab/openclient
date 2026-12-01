var RoomPropertyMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomPropertyMessageEvent");
  }
  constructor(e) {
    super(e, RoomPropertyMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
