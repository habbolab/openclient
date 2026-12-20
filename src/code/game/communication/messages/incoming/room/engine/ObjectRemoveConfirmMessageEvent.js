var ObjectRemoveConfirmMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ObjectRemoveConfirmMessageEvent");
  }
  constructor(callback) {
    super(callback, ObjectRemoveConfirmMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
