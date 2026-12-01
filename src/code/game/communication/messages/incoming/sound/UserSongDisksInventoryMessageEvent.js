var UserSongDisksInventoryMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserSongDisksInventoryMessageEvent");
  }
  constructor(e) {
    super(e, UserSongDisksInventoryMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
