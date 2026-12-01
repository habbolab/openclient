var ForumThreadsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ForumThreadsMessageEvent");
  }
  constructor(e) {
    super(e, ForumThreadsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
