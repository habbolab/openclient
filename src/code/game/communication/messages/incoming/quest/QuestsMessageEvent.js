var QuestsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "QuestsMessageEvent");
  }
  constructor(e) {
    super(e, QuestsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
