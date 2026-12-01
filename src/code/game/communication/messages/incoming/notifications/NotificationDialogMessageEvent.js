var NotificationDialogMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NotificationDialogMessageEvent");
  }
  constructor(e) {
    super(e, NotificationDialogMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
