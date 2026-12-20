var PostThreadMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PostThreadMessageEvent");
  }
  constructor(callback) {
    super(callback, PostThreadMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
