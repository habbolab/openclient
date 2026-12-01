var ForumDataMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ForumDataMessageEvent");
  }
  constructor(e) {
    super(e, ForumDataMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
