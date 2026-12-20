var Game2WeeklyGroupLeaderboardEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2WeeklyGroupLeaderboardEvent");
  }
  constructor(callback) {
    super(callback, Game2WeeklyGroupLeaderboardParser);
  }
  getParser() {
    return this._parser;
  }
};
