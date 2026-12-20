var ChatReviewSessionStartedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ChatReviewSessionStartedMessageEvent");
  }
  constructor(callback) {
    super(callback, ChatReviewSessionStartedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
