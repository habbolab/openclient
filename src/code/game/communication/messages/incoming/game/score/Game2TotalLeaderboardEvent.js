var Game2TotalLeaderboardEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2TotalLeaderboardEvent");
  }
  constructor(e) {
    super(e, Game2LeaderboardParser);
  }
  getParser() {
    return this._parser;
  }
};
