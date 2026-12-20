var BannedUsersFromRoomEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BannedUsersFromRoomEvent");
  }
  constructor(callback) {
    super(callback, BannedUsersFromRoomParser);
  }
  getParser() {
    return this._parser;
  }
};
