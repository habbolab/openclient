var PostMessageMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PostMessageMessageEvent");
  }
  constructor(callback) {
    super(callback, PostMessageMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
