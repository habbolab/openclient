var Game2TotalGroupLeaderboardEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2TotalGroupLeaderboardEvent");
  }
  constructor(e) {
    super(e, Game2GroupLeaderboardParser);
  }
  getParser() {
    return this._parser;
  }
};
