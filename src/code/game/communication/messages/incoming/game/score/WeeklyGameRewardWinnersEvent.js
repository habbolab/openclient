var WeeklyGameRewardWinnersEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WeeklyGameRewardWinnersEvent");
  }
  constructor(callback) {
    super(callback, WeeklyGameRewardWinnersParser);
  }
  getParser() {
    return this._parser;
  }
};
