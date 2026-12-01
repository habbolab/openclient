var PostMessageMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PostMessageMessageEvent");
  }
  constructor(e) {
    super(e, PostMessageMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
