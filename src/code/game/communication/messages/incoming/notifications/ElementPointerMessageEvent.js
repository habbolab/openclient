var ElementPointerMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ElementPointerMessageEvent");
  }
  constructor(callback) {
    super(callback, ElementPointerMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
