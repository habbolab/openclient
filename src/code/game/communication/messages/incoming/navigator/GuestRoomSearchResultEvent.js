var GuestRoomSearchResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuestRoomSearchResultEvent");
  }
  constructor(callback) {
    super(callback, GuestRoomSearchResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
