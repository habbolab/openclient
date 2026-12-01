var ChatReviewSessionDetachedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ChatReviewSessionDetachedMessageEvent");
  }
  constructor(e) {
    super(e, ChatReviewSessionDetachedMessageParser);
  }
};
