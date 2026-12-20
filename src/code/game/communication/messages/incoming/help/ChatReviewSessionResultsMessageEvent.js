var ChatReviewSessionResultsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ChatReviewSessionResultsMessageEvent");
  }
  constructor(callback) {
    super(callback, ChatReviewSessionResultsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
