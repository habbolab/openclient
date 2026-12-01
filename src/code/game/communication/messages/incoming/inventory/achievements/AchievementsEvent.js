var AchievementsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AchievementsEvent");
  }
  constructor(e) {
    super(e, AchievementsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
