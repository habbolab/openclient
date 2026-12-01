var Game2FriendsLeaderboardEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2FriendsLeaderboardEvent");
  }
  constructor(e) {
    super(e, Game2LeaderboardParser);
  }
  getParser() {
    return this._parser;
  }
};
