var IssuePickFailedMessageParser = class {
  static {
    __name(this, "IssuePickFailedMessageParser");
  }
  _issues = null;
  _retryEnabled = false;
  _retryCount = 0;
  get issues() {
    return this._issues;
  }
  get retryEnabled() {
    return this._retryEnabled;
  }
  get retryCount() {
    return this._retryCount;
  }
  flush() {
    this._issues = null;
    return true;
  }
  parse(e) {
    this._issues = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = e.readInteger();
      let s = e.readInteger();
      let o = e.readString();
      let d = new IssueMessageData(a, 0, 0, 0, 0, 0, 0, 0, null, 0, null, s, o, null, 0, []);
      this._issues.push(d);
    }
    this._retryEnabled = e.readBoolean();
    this._retryCount = e.readInteger();
    return true;
  }
};
