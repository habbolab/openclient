var ItemUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ItemUpdateMessageEvent");
  }
  constructor(e) {
    super(e, ItemUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
