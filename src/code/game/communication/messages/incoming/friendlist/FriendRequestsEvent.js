var FriendRequestsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FriendRequestsEvent");
  }
  constructor(e) {
    super(e, FriendRequestsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
