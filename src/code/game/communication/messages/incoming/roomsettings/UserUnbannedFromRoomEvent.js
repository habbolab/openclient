var UserUnbannedFromRoomEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserUnbannedFromRoomEvent");
  }
  constructor(e) {
    super(e, UserUnbannedFromRoomParser);
  }
  getParser() {
    return this._parser;
  }
};
