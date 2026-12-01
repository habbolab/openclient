var AchievementsScoreEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AchievementsScoreEvent");
  }
  constructor(e) {
    super(e, AchievementsScoreMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
