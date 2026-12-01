var BadgeLeaderboardResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BadgeLeaderboardResultMessageEvent");
  }
  constructor(e) {
    super(e, BadgeLeaderboardResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
