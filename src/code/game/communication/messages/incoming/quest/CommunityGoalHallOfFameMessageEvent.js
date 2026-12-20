var CommunityGoalHallOfFameMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CommunityGoalHallOfFameMessageEvent");
  }
  constructor(callback) {
    super(callback, CommunityGoalHallOfFameMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
