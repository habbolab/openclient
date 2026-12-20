var WeeklyCompetitiveFriendsLeaderboardEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WeeklyCompetitiveFriendsLeaderboardEvent");
  }
  constructor(callback) {
    super(callback, Game2WeeklyLeaderboardParser);
  }
  getParser() {
    return this._parser;
  }
};
