var AchievementResolutionProgressMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AchievementResolutionProgressMessageEvent");
  }
  constructor(e) {
    super(e, AchievementResolutionProgressMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
