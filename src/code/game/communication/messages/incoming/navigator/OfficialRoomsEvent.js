var OfficialRoomsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "OfficialRoomsEvent");
  }
  constructor(callback) {
    super(callback, OfficialRoomsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
