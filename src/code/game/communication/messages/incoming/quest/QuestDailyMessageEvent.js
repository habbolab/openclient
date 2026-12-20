var QuestDailyMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "QuestDailyMessageEvent");
  }
  constructor(callback) {
    super(callback, QuestDailyMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
