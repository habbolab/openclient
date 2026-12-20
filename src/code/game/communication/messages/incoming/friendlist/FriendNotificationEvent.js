var FriendNotificationEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FriendNotificationEvent");
  }
  constructor(callback) {
    super(callback, FriendNotificationMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
