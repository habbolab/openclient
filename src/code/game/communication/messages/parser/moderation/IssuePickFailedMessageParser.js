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
      let issueId = wrapper.readInteger();
      let pickerUserId = wrapper.readInteger();
      let pickerUserName = wrapper.readString();
      let issueMessageData = new IssueMessageData(
        issueId,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        null,
        0,
        null,
        pickerUserId,
        pickerUserName,
        null,
        0,
        [],
      );
      this._issues.push(issueMessageData);
    }
    this._retryEnabled = wrapper.readBoolean();
    this._retryCount = wrapper.readInteger();
    return true;
  }
};
