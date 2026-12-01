var ConsoleMessageHistoryEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ConsoleMessageHistoryEvent");
  }
  constructor(e) {
    super(e, ConsoleMessageHistoryMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
