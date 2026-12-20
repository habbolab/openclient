var CommunityGoalProgressMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CommunityGoalProgressMessageEvent");
  }
  constructor(callback) {
    super(callback, CommunityGoalProgressMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
