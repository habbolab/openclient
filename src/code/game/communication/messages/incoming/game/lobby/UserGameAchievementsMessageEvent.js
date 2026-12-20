var UserGameAchievementsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserGameAchievementsMessageEvent");
  }
  constructor(callback) {
    super(callback, UserGameAchievementsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
