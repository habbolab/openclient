var IssueInfoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IssueInfoMessageEvent");
  }
  constructor(callback) {
    super(callback, IssueInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
