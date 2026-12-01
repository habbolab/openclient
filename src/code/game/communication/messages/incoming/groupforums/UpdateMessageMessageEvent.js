var UpdateMessageMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UpdateMessageMessageEvent");
  }
  constructor(e) {
    super(e, UpdateMessageMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
