var UserUnbannedFromRoomEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserUnbannedFromRoomEvent");
  }
  constructor(callback) {
    super(callback, UserUnbannedFromRoomParser);
  }
  getParser() {
    return this._parser;
  }
};
