var DailyTasksActiveListMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "DailyTasksActiveListMessageEvent");
  }
  constructor(e) {
    super(e, DailyTasksActiveListMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
