var WeeklyCompetitiveLeaderboardEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WeeklyCompetitiveLeaderboardEvent");
  }
  constructor(e) {
    super(e, Game2WeeklyLeaderboardParser);
  }
  getParser() {
    return this._parser;
  }
};
