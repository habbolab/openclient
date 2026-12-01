var ForumsListMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ForumsListMessageEvent");
  }
  constructor(e) {
    super(e, GetForumsListMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
