var ObjectAddMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ObjectAddMessageEvent");
  }
  constructor(e) {
    super(e, ObjectAddMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
