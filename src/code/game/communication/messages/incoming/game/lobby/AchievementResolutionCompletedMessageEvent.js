var AchievementResolutionCompletedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AchievementResolutionCompletedMessageEvent");
  }
  constructor(callback) {
    super(callback, AchievementResolutionCompletedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
