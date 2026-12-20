var IsFirstLoginOfDayEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IsFirstLoginOfDayEvent");
  }
  constructor(callback) {
    super(callback, IsFirstLoginOfDayParser);
  }
  getParser() {
    return this._parser;
  }
};
