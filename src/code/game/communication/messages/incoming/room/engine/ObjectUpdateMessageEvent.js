var ObjectUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ObjectUpdateMessageEvent");
  }
  constructor(e) {
    super(e, ObjectUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
