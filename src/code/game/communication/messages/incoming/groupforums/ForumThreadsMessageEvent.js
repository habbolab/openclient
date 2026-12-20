var ForumThreadsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ForumThreadsMessageEvent");
  }
  constructor(callback) {
    super(callback, ForumThreadsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
