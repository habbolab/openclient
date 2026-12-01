var UnreadForumsCountMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UnreadForumsCountMessageEvent");
  }
  constructor(e) {
    super(e, UnreadForumsCountMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
