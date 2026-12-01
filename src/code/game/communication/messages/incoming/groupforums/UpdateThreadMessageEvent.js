var UpdateThreadMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UpdateThreadMessageEvent");
  }
  constructor(e) {
    super(e, UpdateThreadMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
