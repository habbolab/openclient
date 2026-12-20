var ChatReviewSessionVotingStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ChatReviewSessionVotingStatusMessageEvent");
  }
  constructor(callback) {
    super(callback, ChatReviewSessionVotingStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
