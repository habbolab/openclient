var HabboUserBadgesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabboUserBadgesMessageEvent");
  }
  constructor(callback) {
    super(callback, HabboUserBadgesMessageParser);
  }
  get badges() {
    return this._parser.badges;
  }
  get selectedBadges() {
    return this._parser.selectedBadges;
  }
  get userId() {
    return this._parser.userId;
  }
};
