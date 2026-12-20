var Game2WeeklyLeaderboardEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2WeeklyLeaderboardEvent");
  }
  constructor(callback) {
    super(callback, Game2WeeklyLeaderboardParser);
  }
  getParser() {
    return this._parser;
  }
};
