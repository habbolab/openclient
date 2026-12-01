var IssueInfoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IssueInfoMessageEvent");
  }
  constructor(e) {
    super(e, IssueInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
