var WeeklyGameRewardEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WeeklyGameRewardEvent");
  }
  constructor(callback) {
    super(callback, WeeklyGameRewardParser);
  }
  getParser() {
    return this._parser;
  }
};
