var IssuePickFailedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IssuePickFailedMessageEvent");
  }
  constructor(callback) {
    super(callback, IssuePickFailedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
