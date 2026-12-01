var IssueDeletedMessageParser = class {
  static {
    __name(this, "IssueDeletedMessageParser");
  }
  _issueId = 0;
  get issueId() {
    return this._issueId;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._issueId = e.readInteger();
    return true;
  }
};
