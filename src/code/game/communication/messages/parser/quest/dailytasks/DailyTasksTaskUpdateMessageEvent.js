var DailyTasksTaskUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "DailyTasksTaskUpdateMessageEvent");
  }
  constructor(callback) {
    super(callback, DailyTasksTaskUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
