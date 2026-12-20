var CompetitionVotingInfoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CompetitionVotingInfoMessageEvent");
  }
  constructor(callback) {
    super(callback, CompetitionVotingInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
