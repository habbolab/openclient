var WeeklyCompetitiveLeaderboardEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WeeklyCompetitiveLeaderboardEvent");
  }
  constructor(callback) {
    super(callback, Game2WeeklyLeaderboardParser);
  }
  getParser() {
    return this._parser;
  }
};
