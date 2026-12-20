var HabboAchievementNotificationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabboAchievementNotificationMessageEvent");
  }
  constructor(callback) {
    super(callback, HabboAchievementNotificationMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
