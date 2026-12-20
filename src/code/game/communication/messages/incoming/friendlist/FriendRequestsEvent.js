var FriendRequestsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FriendRequestsEvent");
  }
  constructor(callback) {
    super(callback, FriendRequestsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
