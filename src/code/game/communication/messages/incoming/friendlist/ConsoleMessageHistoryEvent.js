var ConsoleMessageHistoryEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ConsoleMessageHistoryEvent");
  }
  constructor(callback) {
    super(callback, ConsoleMessageHistoryMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
