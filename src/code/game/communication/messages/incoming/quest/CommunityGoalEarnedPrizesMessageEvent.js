var CommunityGoalEarnedPrizesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CommunityGoalEarnedPrizesMessageEvent");
  }
  constructor(e) {
    super(e, CommunityGoalEarnedPrizesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
