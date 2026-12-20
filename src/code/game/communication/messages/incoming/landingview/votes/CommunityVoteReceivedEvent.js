var CommunityVoteReceivedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CommunityVoteReceivedEvent");
  }
  constructor(callback) {
    super(callback, CommunityVoteReceivedParser);
  }
  getParser() {
    return this._parser;
  }
};
