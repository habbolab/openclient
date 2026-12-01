var CommunityVoteReceivedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CommunityVoteReceivedEvent");
  }
  constructor(e) {
    super(e, CommunityVoteReceivedParser);
  }
  getParser() {
    return this._parser;
  }
};
