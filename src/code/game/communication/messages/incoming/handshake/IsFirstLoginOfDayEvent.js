var IsFirstLoginOfDayEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IsFirstLoginOfDayEvent");
  }
  constructor(e) {
    super(e, IsFirstLoginOfDayParser);
  }
  getParser() {
    return this._parser;
  }
};
