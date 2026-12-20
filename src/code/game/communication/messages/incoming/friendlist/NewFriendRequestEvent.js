var NewFriendRequestEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NewFriendRequestEvent");
  }
  constructor(callback) {
    super(callback, NewFriendRequestMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
