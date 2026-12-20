var AchievementResolutionsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AchievementResolutionsMessageEvent");
  }
  constructor(callback) {
    super(callback, AchievementResolutionsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
