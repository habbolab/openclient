var BadgeLeaderboardResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BadgeLeaderboardResultMessageEvent");
  }
  constructor(callback) {
    super(callback, BadgeLeaderboardResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
