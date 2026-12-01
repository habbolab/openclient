var GetGuestRoomResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GetGuestRoomResultEvent");
  }
  constructor(e) {
    super(e, GetGuestRoomResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
