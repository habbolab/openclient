var ForumsListMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ForumsListMessageEvent");
  }
  constructor(callback) {
    super(callback, GetForumsListMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
