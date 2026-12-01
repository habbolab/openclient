var QuestDailyMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "QuestDailyMessageEvent");
  }
  constructor(e) {
    super(e, QuestDailyMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
