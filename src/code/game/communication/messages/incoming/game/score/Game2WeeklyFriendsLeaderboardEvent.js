var Game2WeeklyFriendsLeaderboardEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2WeeklyFriendsLeaderboardEvent");
  }
  constructor(callback) {
    super(callback, Game2WeeklyLeaderboardParser);
  }
  getParser() {
    return this._parser;
  }
};
