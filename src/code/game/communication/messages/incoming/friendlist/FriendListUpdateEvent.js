var FriendListUpdateEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FriendListUpdateEvent");
  }
  constructor(callback) {
    super(callback, FriendListUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
