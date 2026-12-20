var ObjectRemoveMultipleMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ObjectRemoveMultipleMessageEvent");
  }
  constructor(callback) {
    super(callback, ObjectRemoveMultipleMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
