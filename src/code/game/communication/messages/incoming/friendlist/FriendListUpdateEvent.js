var FriendListUpdateEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FriendListUpdateEvent");
  }
  constructor(e) {
    super(e, FriendListUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
