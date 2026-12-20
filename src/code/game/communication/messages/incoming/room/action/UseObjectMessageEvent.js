var UseObjectMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UseObjectMessageEvent");
  }
  constructor(callback) {
    super(callback, UseObjectMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
