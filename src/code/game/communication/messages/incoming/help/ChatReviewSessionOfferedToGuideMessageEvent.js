var ChatReviewSessionOfferedToGuideMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ChatReviewSessionOfferedToGuideMessageEvent");
  }
  constructor(e) {
    super(e, ChatReviewSessionOfferedToGuideMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
