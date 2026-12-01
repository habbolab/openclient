var PostThreadMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PostThreadMessageEvent");
  }
  constructor(e) {
    super(e, PostThreadMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
