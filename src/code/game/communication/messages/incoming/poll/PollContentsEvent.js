var PollContentsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PollContentsEvent");
  }
  constructor(callback) {
    super(callback, PollContentsParser);
  }
  getParser() {
    return this._parser;
  }
};
