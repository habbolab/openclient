var ObjectsDataUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ObjectsDataUpdateMessageEvent");
  }
  constructor(e) {
    super(e, ObjectsDataUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
