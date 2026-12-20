var HabboGroupBadgesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabboGroupBadgesMessageEvent");
  }
  constructor(callback) {
    super(callback, HabboGroupBadgesMessageParser);
  }
  get badges() {
    return this._parser.badges;
  }
};
