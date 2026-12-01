var ObjectDataUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ObjectDataUpdateMessageEvent");
  }
  constructor(e) {
    super(e, ObjectDataUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
