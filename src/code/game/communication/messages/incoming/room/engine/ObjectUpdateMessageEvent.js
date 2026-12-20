var ObjectUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ObjectUpdateMessageEvent");
  }
  constructor(callback) {
    super(callback, ObjectUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
