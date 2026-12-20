var IssueCloseNotificationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IssueCloseNotificationMessageEvent");
  }
  constructor(callback) {
    super(callback, IssueCloseNotificationMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
