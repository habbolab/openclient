var AchievementsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AchievementsEvent");
  }
  constructor(callback) {
    super(callback, AchievementsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
