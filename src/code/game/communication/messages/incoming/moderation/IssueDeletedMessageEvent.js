var IssueDeletedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IssueDeletedMessageEvent");
  }
  constructor(callback) {
    super(callback, IssueDeletedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
