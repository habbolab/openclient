var CustomUserNotificationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CustomUserNotificationMessageEvent");
  }
  constructor(e) {
    super(e, CustomUserNotificationMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
