var ChatReviewSessionDetachedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ChatReviewSessionDetachedMessageEvent");
  }
  constructor(callback) {
    super(callback, ChatReviewSessionDetachedMessageParser);
  }
};
