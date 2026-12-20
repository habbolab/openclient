var CustomUserNotificationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CustomUserNotificationMessageEvent");
  }
  constructor(callback) {
    super(callback, CustomUserNotificationMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
