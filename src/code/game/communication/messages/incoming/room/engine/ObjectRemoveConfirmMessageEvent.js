var ObjectRemoveConfirmMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ObjectRemoveConfirmMessageEvent");
  }
  constructor(e) {
    super(e, ObjectRemoveConfirmMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
