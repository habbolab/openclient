var AchievementResolutionProgressMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AchievementResolutionProgressMessageEvent");
  }
  constructor(callback) {
    super(callback, AchievementResolutionProgressMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
