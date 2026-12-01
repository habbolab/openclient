var ChatReviewSessionResultsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ChatReviewSessionResultsMessageEvent");
  }
  constructor(e) {
    super(e, ChatReviewSessionResultsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
