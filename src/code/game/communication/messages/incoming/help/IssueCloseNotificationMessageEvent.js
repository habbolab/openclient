var IssueCloseNotificationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IssueCloseNotificationMessageEvent");
  }
  constructor(e) {
    super(e, IssueCloseNotificationMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
