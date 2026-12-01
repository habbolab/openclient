var ObjectRemoveMultipleMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ObjectRemoveMultipleMessageEvent");
  }
  constructor(e) {
    super(e, ObjectRemoveMultipleMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
