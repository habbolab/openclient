var UnreadForumsCountMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UnreadForumsCountMessageEvent");
  }
  constructor(callback) {
    super(callback, UnreadForumsCountMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
