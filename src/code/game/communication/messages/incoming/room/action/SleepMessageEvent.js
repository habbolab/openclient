var SleepMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SleepMessageEvent");
  }
  constructor(callback) {
    super(callback, SleepMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
