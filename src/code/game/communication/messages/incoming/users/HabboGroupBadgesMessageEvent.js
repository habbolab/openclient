var HabboGroupBadgesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabboGroupBadgesMessageEvent");
  }
  constructor(e) {
    super(e, HabboGroupBadgesMessageParser);
  }
  get badges() {
    return this._parser.badges;
  }
};
