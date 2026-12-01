var UserGameAchievementsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserGameAchievementsMessageEvent");
  }
  constructor(e) {
    super(e, UserGameAchievementsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
