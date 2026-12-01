var PollErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PollErrorEvent");
  }
  constructor(e) {
    super(e, PollErrorParser);
  }
  getParser() {
    return this._parser;
  }
};
