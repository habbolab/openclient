var SleepMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SleepMessageEvent");
  }
  constructor(e) {
    super(e, SleepMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
