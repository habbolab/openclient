var ForumDataMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ForumDataMessageEvent");
  }
  constructor(callback) {
    super(callback, ForumDataMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
