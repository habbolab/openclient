var ObjectRemoveMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ObjectRemoveMessageEvent");
  }
  constructor(callback) {
    super(callback, ObjectRemoveMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
