var CommunityGoalHallOfFameMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CommunityGoalHallOfFameMessageEvent");
  }
  constructor(e) {
    super(e, CommunityGoalHallOfFameMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
