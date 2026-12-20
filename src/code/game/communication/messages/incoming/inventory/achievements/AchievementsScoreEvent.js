var AchievementsScoreEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AchievementsScoreEvent");
  }
  constructor(callback) {
    super(callback, AchievementsScoreMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
