var IssueCloseNotificationMessageParser = class {
  static {
    __name(this, "IssueCloseNotificationMessageParser");
  }
  _closeReason = 0;
  _messageText = "";
  flush() {
    return true;
  }
  parse(wrapper) {
    this._closeReason = wrapper.readInteger();
    this._messageText = wrapper.readString();
    return true;
  }
  get closeReason() {
    return this._closeReason;
  }
  get messageText() {
    return this._messageText;
  }
};
