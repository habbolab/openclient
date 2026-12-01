var DailyTasksTasksAddedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "DailyTasksTasksAddedMessageEvent");
  }
  constructor(e) {
    super(e, DailyTasksTasksAddedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
