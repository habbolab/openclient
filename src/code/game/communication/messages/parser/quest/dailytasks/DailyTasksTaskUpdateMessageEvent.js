var DailyTasksTaskUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "DailyTasksTaskUpdateMessageEvent");
  }
  constructor(e) {
    super(e, DailyTasksTaskUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
