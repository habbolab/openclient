var CommunityGoalProgressMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CommunityGoalProgressMessageEvent");
  }
  constructor(e) {
    super(e, CommunityGoalProgressMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
