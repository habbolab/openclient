var CommunityGoalEarnedPrizesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CommunityGoalEarnedPrizesMessageEvent");
  }
  constructor(callback) {
    super(callback, CommunityGoalEarnedPrizesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
