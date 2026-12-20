var NotificationDialogMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NotificationDialogMessageEvent");
  }
  constructor(callback) {
    super(callback, NotificationDialogMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
