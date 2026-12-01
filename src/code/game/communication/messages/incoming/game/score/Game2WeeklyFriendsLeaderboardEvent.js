var Game2WeeklyFriendsLeaderboardEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2WeeklyFriendsLeaderboardEvent");
  }
  constructor(e) {
    super(e, Game2WeeklyLeaderboardParser);
  }
  getParser() {
    return this._parser;
  }
};
