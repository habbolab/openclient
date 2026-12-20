var ObjectsDataUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ObjectsDataUpdateMessageEvent");
  }
  constructor(callback) {
    super(callback, ObjectsDataUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
