var ObjectRemoveMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ObjectRemoveMessageEvent");
  }
  constructor(e) {
    super(e, ObjectRemoveMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
