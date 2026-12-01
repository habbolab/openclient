var ElementPointerMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ElementPointerMessageEvent");
  }
  constructor(e) {
    super(e, ElementPointerMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
