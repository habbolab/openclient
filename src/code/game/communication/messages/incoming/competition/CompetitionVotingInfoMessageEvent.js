var CompetitionVotingInfoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CompetitionVotingInfoMessageEvent");
  }
  constructor(e) {
    super(e, CompetitionVotingInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
