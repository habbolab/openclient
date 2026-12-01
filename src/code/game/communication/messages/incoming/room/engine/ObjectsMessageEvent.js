var ObjectsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ObjectsMessageEvent");
  }
  constructor(e) {
    super(e, ObjectsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
