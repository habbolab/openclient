var FollowFriendFailedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FollowFriendFailedEvent");
  }
  constructor(callback) {
    super(callback, FollowFriendFailedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
