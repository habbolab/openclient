var WeeklyCompetitiveFriendsLeaderboardEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WeeklyCompetitiveFriendsLeaderboardEvent");
  }
  constructor(e) {
    super(e, Game2WeeklyLeaderboardParser);
  }
  getParser() {
    return this._parser;
  }
};
