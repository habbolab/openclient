var UserSongDisksInventoryMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserSongDisksInventoryMessageEvent");
  }
  constructor(callback) {
    super(callback, UserSongDisksInventoryMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
