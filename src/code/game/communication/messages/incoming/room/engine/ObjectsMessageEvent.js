var ObjectsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ObjectsMessageEvent");
  }
  constructor(callback) {
    super(callback, ObjectsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
