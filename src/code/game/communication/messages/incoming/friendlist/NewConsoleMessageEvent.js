var NewConsoleMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NewConsoleMessageEvent");
  }
  constructor(e) {
    super(e, NewConsoleMessageMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
