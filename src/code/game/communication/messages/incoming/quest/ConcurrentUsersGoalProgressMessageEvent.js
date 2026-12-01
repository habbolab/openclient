var ConcurrentUsersGoalProgressMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ConcurrentUsersGoalProgressMessageEvent");
  }
  constructor(e) {
    super(e, ConcurrentUsersGoalProgressMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
