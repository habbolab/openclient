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
  parse(wrapper) {
    this._issues = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let a = wrapper.readInteger();
      let s = wrapper.readInteger();
      let o = wrapper.readString();
      let issueMessageData = new IssueMessageData(a, 0, 0, 0, 0, 0, 0, 0, null, 0, null, s, o, null, 0, []);
      this._issues.push(issueMessageData);
    }
    this._retryEnabled = wrapper.readBoolean();
    this._retryCount = wrapper.readInteger();
    return true;
  }
};
