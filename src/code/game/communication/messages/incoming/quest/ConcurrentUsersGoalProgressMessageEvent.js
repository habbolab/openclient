var ConcurrentUsersGoalProgressMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ConcurrentUsersGoalProgressMessageEvent");
  }
  constructor(callback) {
    super(callback, ConcurrentUsersGoalProgressMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
