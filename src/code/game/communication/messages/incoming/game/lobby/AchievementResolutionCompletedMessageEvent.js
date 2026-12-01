var AchievementResolutionCompletedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AchievementResolutionCompletedMessageEvent");
  }
  constructor(e) {
    super(e, AchievementResolutionCompletedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
