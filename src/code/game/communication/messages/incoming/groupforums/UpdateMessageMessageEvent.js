var UpdateMessageMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UpdateMessageMessageEvent");
  }
  constructor(callback) {
    super(callback, UpdateMessageMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
