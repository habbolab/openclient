var ChatReviewSessionStartedMessageParser = class {
  static {
    __name(this, "ChatReviewSessionStartedMessageParser");
  }
  _votingTimeout = -1;
  _chatRecord = null;
  flush() {
    this._votingTimeout = -1;
    this._chatRecord = null;
    return true;
  }
  parse(e) {
    this._votingTimeout = e.readInteger();
    this._chatRecord = e.readString();
    return true;
  }
  get votingTimeout() {
    return this._votingTimeout;
  }
  get chatRecord() {
    return this._chatRecord;
  }
};
