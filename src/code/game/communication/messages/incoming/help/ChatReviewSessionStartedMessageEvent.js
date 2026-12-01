var ChatReviewSessionStartedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ChatReviewSessionStartedMessageEvent");
  }
  constructor(e) {
    super(e, ChatReviewSessionStartedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
