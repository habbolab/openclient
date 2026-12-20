var AchievementEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AchievementEvent");
  }
  constructor(callback) {
    super(callback, AchievementMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
