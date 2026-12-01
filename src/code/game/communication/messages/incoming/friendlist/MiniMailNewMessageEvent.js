var MiniMailNewMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MiniMailNewMessageEvent");
  }
  constructor(e) {
    super(e, MiniMailNewMessageMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
