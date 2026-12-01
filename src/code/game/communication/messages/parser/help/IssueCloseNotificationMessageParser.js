var IssueCloseNotificationMessageParser = class {
  static {
    __name(this, "IssueCloseNotificationMessageParser");
  }
  _closeReason = 0;
  _messageText = "";
  flush() {
    return true;
  }
  parse(e) {
    this._closeReason = e.readInteger();
    this._messageText = e.readString();
    return true;
  }
  get closeReason() {
    return this._closeReason;
  }
  get messageText() {
    return this._messageText;
  }
};
