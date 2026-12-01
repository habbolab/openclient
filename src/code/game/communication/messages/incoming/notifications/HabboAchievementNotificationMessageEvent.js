var HabboAchievementNotificationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabboAchievementNotificationMessageEvent");
  }
  constructor(e) {
    super(e, HabboAchievementNotificationMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
