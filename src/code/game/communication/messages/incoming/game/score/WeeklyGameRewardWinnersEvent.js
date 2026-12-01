var WeeklyGameRewardWinnersEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WeeklyGameRewardWinnersEvent");
  }
  constructor(e) {
    super(e, WeeklyGameRewardWinnersParser);
  }
  getParser() {
    return this._parser;
  }
};
