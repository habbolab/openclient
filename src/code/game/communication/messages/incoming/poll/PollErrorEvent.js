var PollErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PollErrorEvent");
  }
  constructor(callback) {
    super(callback, PollErrorParser);
  }
  getParser() {
    return this._parser;
  }
};
