var HabboUserBadgesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabboUserBadgesMessageEvent");
  }
  constructor(e) {
    super(e, HabboUserBadgesMessageParser);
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
