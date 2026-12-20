var QuestsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "QuestsMessageEvent");
  }
  constructor(callback) {
    super(callback, QuestsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
