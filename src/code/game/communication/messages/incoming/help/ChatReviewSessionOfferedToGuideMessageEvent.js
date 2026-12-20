var ChatReviewSessionOfferedToGuideMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ChatReviewSessionOfferedToGuideMessageEvent");
  }
  constructor(callback) {
    super(callback, ChatReviewSessionOfferedToGuideMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
