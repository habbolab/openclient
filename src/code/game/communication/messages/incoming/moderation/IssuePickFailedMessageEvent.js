var IssuePickFailedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IssuePickFailedMessageEvent");
  }
  constructor(e) {
    super(e, IssuePickFailedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
