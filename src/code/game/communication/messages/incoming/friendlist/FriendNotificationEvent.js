var FriendNotificationEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FriendNotificationEvent");
  }
  constructor(e) {
    super(e, FriendNotificationMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
