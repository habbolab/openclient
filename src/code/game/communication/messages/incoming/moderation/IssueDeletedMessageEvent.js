var IssueDeletedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IssueDeletedMessageEvent");
  }
  constructor(e) {
    super(e, IssueDeletedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
