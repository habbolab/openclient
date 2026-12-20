var GetGuestRoomResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GetGuestRoomResultEvent");
  }
  constructor(callback) {
    super(callback, GetGuestRoomResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
