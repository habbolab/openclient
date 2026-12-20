var ObjectAddMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ObjectAddMessageEvent");
  }
  constructor(callback) {
    super(callback, ObjectAddMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
