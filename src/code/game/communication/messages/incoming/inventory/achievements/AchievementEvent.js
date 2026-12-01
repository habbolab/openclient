var AchievementEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AchievementEvent");
  }
  constructor(e) {
    super(e, AchievementMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
