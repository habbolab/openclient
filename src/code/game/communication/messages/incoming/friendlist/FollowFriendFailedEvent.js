var FollowFriendFailedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FollowFriendFailedEvent");
  }
  constructor(e) {
    super(e, FollowFriendFailedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
