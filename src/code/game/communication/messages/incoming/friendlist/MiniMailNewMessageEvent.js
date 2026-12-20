var MiniMailNewMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MiniMailNewMessageEvent");
  }
  constructor(callback) {
    super(callback, MiniMailNewMessageMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
