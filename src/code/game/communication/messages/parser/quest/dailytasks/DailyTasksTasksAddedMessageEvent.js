var DailyTasksTasksAddedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "DailyTasksTasksAddedMessageEvent");
  }
  constructor(callback) {
    super(callback, DailyTasksTasksAddedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
