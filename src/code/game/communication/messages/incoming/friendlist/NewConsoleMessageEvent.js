var NewConsoleMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NewConsoleMessageEvent");
  }
  constructor(callback) {
    super(callback, NewConsoleMessageMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
