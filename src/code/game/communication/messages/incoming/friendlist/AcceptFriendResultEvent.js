var AcceptFriendResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AcceptFriendResultEvent");
  }
  constructor(callback) {
    super(callback, AcceptFriendResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
