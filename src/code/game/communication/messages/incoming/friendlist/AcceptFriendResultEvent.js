var AcceptFriendResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AcceptFriendResultEvent");
  }
  constructor(e) {
    super(e, AcceptFriendResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
