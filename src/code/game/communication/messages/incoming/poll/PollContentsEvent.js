var PollContentsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PollContentsEvent");
  }
  constructor(e) {
    super(e, PollContentsParser);
  }
  getParser() {
    return this._parser;
  }
};
