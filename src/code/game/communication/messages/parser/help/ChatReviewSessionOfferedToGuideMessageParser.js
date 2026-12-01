var ChatReviewSessionOfferedToGuideMessageParser = class {
  static {
    __name(this, "ChatReviewSessionOfferedToGuideMessageParser");
  }
  _acceptanceTimeout = -1;
  flush() {
    this._acceptanceTimeout = -1;
    return true;
  }
  parse(e) {
    this._acceptanceTimeout = e.readInteger();
    return true;
  }
  get acceptanceTimeout() {
    return this._acceptanceTimeout;
  }
};
