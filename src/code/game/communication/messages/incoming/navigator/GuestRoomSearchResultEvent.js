var GuestRoomSearchResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuestRoomSearchResultEvent");
  }
  constructor(e) {
    super(e, GuestRoomSearchResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
