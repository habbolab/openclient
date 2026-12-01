var WeeklyGameRewardEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WeeklyGameRewardEvent");
  }
  constructor(e) {
    super(e, WeeklyGameRewardParser);
  }
  getParser() {
    return this._parser;
  }
};
