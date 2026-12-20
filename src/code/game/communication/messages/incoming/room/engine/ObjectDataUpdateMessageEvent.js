var ObjectDataUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ObjectDataUpdateMessageEvent");
  }
  constructor(callback) {
    super(callback, ObjectDataUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
