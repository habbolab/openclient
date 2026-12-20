var DailyTasksActiveListMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "DailyTasksActiveListMessageEvent");
  }
  constructor(callback) {
    super(callback, DailyTasksActiveListMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
