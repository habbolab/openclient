var ChatReviewSessionVotingStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ChatReviewSessionVotingStatusMessageEvent");
  }
  constructor(e) {
    super(e, ChatReviewSessionVotingStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
