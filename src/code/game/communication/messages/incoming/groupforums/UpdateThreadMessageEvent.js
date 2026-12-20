var UpdateThreadMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UpdateThreadMessageEvent");
  }
  constructor(callback) {
    super(callback, UpdateThreadMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
