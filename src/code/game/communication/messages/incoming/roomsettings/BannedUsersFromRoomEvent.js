var BannedUsersFromRoomEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BannedUsersFromRoomEvent");
  }
  constructor(e) {
    super(e, BannedUsersFromRoomParser);
  }
  getParser() {
    return this._parser;
  }
};
