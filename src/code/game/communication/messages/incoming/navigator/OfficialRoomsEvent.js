var OfficialRoomsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "OfficialRoomsEvent");
  }
  constructor(e) {
    super(e, OfficialRoomsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
